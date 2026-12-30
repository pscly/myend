from contextlib import closing
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from app import app
from entities.ysqlite import YSqlite1
from zhixu import store, module_store, balances

BASE = '/api/modules'


class ModuleTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        original = YSqlite1.__init__
        for p in (patch.object(YSqlite1, '__init__', lambda obj: original(obj, temp.name+'/qa.db')),
                  patch.dict(app.config, TESTING=True, SECRET_KEY='local-test')):
            p.start()
            self.addCleanup(p.stop)
        store.install()
        module_store.install()
        with closing(store.connect()) as c, c:
            c.executemany('INSERT INTO users VALUES(?,?,NULL,?,0)', [(1,'Owner',1),(2,'Reader',0)])
        self.a, self.b = app.test_client(), app.test_client()
        for client, name in [(self.a,'Owner'),(self.b,'Reader')]:
            with client.session_transaction() as session:
                session.update(_user_id=name, stamp='demo')
            client.environ_base['HTTP_X_SESSION'] = 'demo'

    def widget(self):
        result = self.b.post(BASE, json=dict(title='日历', provider='html', html='<b>Test</b>'))
        self.assertEqual(result.status_code, 201)
        return BASE+'/'+result.json['id']

    def test_navigation(self):
        url = BASE+'/navigation'
        self.assertEqual(app.test_client().get(url).status_code, 401)
        self.assertEqual(self.b.get(url, headers={'X-Session':'wrong'}).status_code, 401)
        path = self.widget()
        with patch.object(balances,'fetch',return_value=({'CNY':'10'},{})):
            self.assertEqual(self.b.post(BASE, json=dict(
                title='Site', provider='deepseek', token='fixture_only')).status_code, 201)
        self.assertEqual(self.a.get(url).json, [])
        widgets = self.b.get(BASE+'?view=html').json['items']
        self.assertEqual([r['title'] for r in widgets], ['日历'])
        self.assertEqual(set(widgets[0]), {'id','title','provider','pinned','height','rev'})
        self.assertEqual(self.b.get(url).json, [dict(id=path.split('/')[-1], title='日历')])
        self.assertEqual(self.b.patch(path,json={'rev':2,'title':'改名'}).status_code,200)
        self.assertEqual(self.b.get(url).json[0]['title'], '改名')
        self.assertEqual(self.b.delete(path,json={'rev':3}).status_code,204)
        self.assertEqual(self.b.get(url).json, [])

    def test_scope(self):
        self.assertEqual(app.test_client().get(BASE).status_code, 401)
        self.assertEqual(self.a.get(BASE,headers={'X-Session':'bad'}).status_code, 401)
        self.assertEqual(self.a.get(BASE,headers={'Sec-Fetch-Site':'cross-site'}).status_code,403)
        path = self.widget()
        self.assertEqual(self.a.get(BASE).json['items'], [])
        self.assertEqual(self.a.get(path).status_code, 404)
        self.assertEqual(self.a.patch(path,json={'rev':2,'title':'renamed'}).status_code,404)
        self.assertEqual(self.a.post(path+'/data',json=dict(op='keys')).status_code,404)
        self.assertEqual(self.a.delete(path,json={'rev':2}).status_code,404)
        self.assertEqual(self.b.get(BASE+'/admin/quotas').status_code,403)
        self.assertEqual(self.b.post(BASE+'/admin/quotas',json=dict(uid=2,mb=100)).status_code,403)
        self.assertEqual(self.b.post(BASE,json=dict(provider='https://example.org')).status_code,400)

    def test_records_and_quota_rollback(self):
        path = self.widget()
        other = self.widget()
        data = path+'/data'
        def send(**d):
            return self.b.post(data,json=d)
        self.assertEqual(self.b.get(BASE).json['mb'],50)
        self.assertTrue(send(op='set',key='a',value=['中文']).json['result'])
        self.assertIsNone(self.b.post(other+'/data',json=dict(op='get',key='a')).json['result'])
        self.assertEqual(send(op='keys').json['result'],['a'])
        used = self.b.get(BASE).json['used']
        self.assertEqual(self.a.post(BASE+'/admin/quotas',json=dict(uid=2,mb=1)).status_code,200)
        self.assertEqual(send(op='set',key='a',value='x'*(1024*1024-6)).status_code,413)
        self.assertEqual(self.b.get(BASE).json['used'],used)
        self.a.post(BASE+'/admin/quotas',json=dict(uid=2,mb=0))
        self.assertEqual(send(op='get',key='a').json['result'],['中文'])
        self.assertEqual(send(op='set',key='b',value='b').status_code,413)
        self.assertEqual(send(op='delete',key='a').status_code,200)
        self.assertEqual(send(op='keys').json['result'],[])
        self.assertEqual(self.b.delete(path,json={'rev':2}).status_code,204)

    def test_editor_revision_and_frame(self):
        path = self.widget()
        self.assertEqual(self.b.patch(path,json=dict(rev=2,pinned=False)).status_code,200)
        self.assertEqual(self.b.patch(path,json=dict(rev=2,html='old')).status_code,409)
        self.assertEqual(self.b.delete(path,json=dict(rev=2)).status_code,409)
        self.assertEqual(self.b.get(path).json['html'],'<b>Test</b>')
        r=self.b.get('/_zx/module-frame')
        self.assertIn('sandbox allow-scripts;',r.headers['Content-Security-Policy'])
        self.assertNotIn('allow-same-origin',r.headers['Content-Security-Policy'])
        self.assertNotIn('Test',r.text)

    def test_providers(self):
        self.assertEqual(balances.parse('deepseek',dict(balance_infos=[
            dict(currency='USD',total_balance='3.55'),dict(currency='CNY',total_balance='0.00')
        ]))[0],{'USD':'3.55','CNY':'0.00'})
        result=balances.parse('sub2api',dict(unit='USD',balance=12.987654321,
            daily_usage=[dict(date='2026-12-28',cost=100,actual_cost=.025,requests=12)]))
        self.assertEqual(result,({'USD':'12.987654321'},{'2026-12-28':dict(unit='USD',cost='0.025',requests=12)}))
        for value in ['NaN','inf','1e900000',None]:
            with self.assertRaises(module_store.Problem):
                balances.number(value)

    @patch('zhixu.balances.fetch')
    def test_secrets_and_history(self, fetch):
        fetch.return_value=({'CNY':'2.50'}, {})
        token='private_test_marker'
        mid=self.a.post(BASE,json=dict(title='Test',provider='deepseek',token=token)).json['id']
        path=BASE+'/'+mid
        fetch.assert_called_once_with(balances.PROVIDERS['deepseek'],token)
        self.assertNotIn(token,self.a.get(BASE).text+self.a.get(path).text)
        self.assertNotIn(token.encode(),(module_store.directory()/'modules.db').read_bytes())
        self.assertEqual(self.a.post(path+'/data',json=dict(op='keys')).status_code,400)
        self.assertEqual(self.a.post(path+'/refresh').status_code,429)
        with module_store.db(True) as c:
            c.execute('UPDATE modules SET attempted=0')
            module_store.put(c,mid,'balance','2020-01-01',dict(at=100,values={'CNY':'20'}))
        fetch.side_effect=module_store.Problem('密钥无效',401)
        self.assertEqual(self.a.post(path+'/refresh').status_code,502)
        self.assertEqual(balances.collect(),0)
        self.assertEqual(fetch.call_count,2)
        row=self.a.get(BASE).json['items'][0]
        self.assertTrue(row['paused'])
        self.assertEqual(list(row['balance'].values())[0]['values'],{'CNY':'2.50'})
        fetch.side_effect=None
        fetch.return_value=({'CNY':'2.25'}, {})
        self.a.patch(path,json=dict(rev=row['rev'],token='another_marker'))
        with module_store.db() as c:
            self.assertEqual(c.execute('SELECT count(*) FROM records').fetchone()[0],2)
        row=self.a.get(BASE).json['items'][0]
        self.assertFalse(row['paused'])
        self.assertEqual(self.a.delete(path,json=dict(rev=row['rev'])).status_code,204)
        with module_store.db() as c:
            self.assertEqual(c.execute('SELECT count(*) FROM records').fetchone()[0],0)

    def test_credit_windows_are_not_daily_costs(self):
        sample = {
            'unit':'Credits', 'remaining':'81.123456789', 'total':100,
            'timezone':'Asia/Shanghai',
            'periods':{
                'today':{'from':'2026-09-30','to':'2026-09-30','days':1,'cost':1.5,'requests':4},
                'last7d':{'from':'2026-09-24','to':'2026-09-30','days':7,'cost':4.5,'requests':9},
                'last30d':{'from':'2026-09-01','to':'2026-09-30','days':30,'cost':15,'requests':80},
            }
        }
        amounts, daily = balances.parse('credits',sample)
        self.assertEqual(amounts,{'Credits':'81.123456789'})
        self.assertEqual(list(daily),['2026-09-30'])
        day = daily['2026-09-30']
        self.assertEqual((day['cost'],day['requests']),('1.5',4))
        self.assertEqual(day['windows']['7'],dict(cost='4.5',requests=9))
        self.assertEqual(day['windows']['30'],dict(cost='15',requests=80))
        sample['periods']['last7d']['to']='2026-09-29'
        self.assertNotIn('7',balances.parse('credits',sample)[1]['2026-09-30']['windows'])
        sample['periods'].pop('today')
        self.assertEqual(balances.parse('credits',sample),(amounts,{}))

    def test_credit_registry_and_units(self):
        (module_store.directory()/'sub2api.json').write_text(
            '{"a":{"host":"one.example.org"},"b":{"host":"two.example.org","kind":"credits"}}')
        self.assertEqual(balances.providers()['a'][2],'sub2api')
        self.assertEqual(balances.providers()['b'][2],'credits')
        self.assertEqual(balances.parse('credits',{'unit':'Credits','remaining':0}),({'Credits':'0'},{}))
        for data in ({'unit':'USD','remaining':7}, {'unit':'Credits','total':20}):
            with self.assertRaises(module_store.Problem):
                balances.parse('credits',data)
