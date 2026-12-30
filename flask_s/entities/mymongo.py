from pymongo import MongoClient
import os


class MyMongo1:
    def __init__(self, table_name=None):
        ip = os.y.config.get("mongodb_ip")
        port = os.y.config.get("mongodb_port")
        user = os.y.config.get("mongodb_user") or ""
        pwd = os.y.config.get("mongodb_pwd") or ""
        if not (user and pwd):
            raise RuntimeError("MongoDB credentials are not configured")
        self.client = MongoClient(
            host=ip, port=int(port), username=user, password=pwd, authSource="admin"
        )

        self.db = self.client["yend1"]  # 等同于：client.db1
        if table_name:
            self.table_user = self.db[table_name]
        else:
            self.table_user = self.db["userinfo"]  # 等同于：db.user

    def disconnect(self):
        self.client.close()

    def save(self, data):
        """
        data 可以是一个dict or list
        args:
            data [dict or list]:
        """
        if isinstance(data, dict):
            if self.find({"_id": data.get("_id")}):
                self.update({"_id": data.get("_id")}, data)
            else:
                self.table_user.insert_many([data])
            return
        if isinstance(data, list):
            self.table_user.insert_many(data)
            return

    def find(self, tiaojian: dict):
        return self.table_user.find_one(tiaojian)  # 这个又是相当于是普通的find，返回对象，需要for

    def find_many(self, tiaojian):
        if tiaojian:
            return self.table_user.find(tiaojian)
        return self.table_user.find()  # 返回所有

    def find_all(self):
        """
        出去后需要自己转换一下才能用 [Dict(i) for i in data]
        """
        return self.table_user.find()

    # #7、更新

    def update(self, tiaojian: dict, data: dict, hebing=False):
        """
        tiaojian : 条件(字典)
        data: 修改后的数据(字典)
        hebing: 是否合并原本数据
        """
        if hebing:
            data1 = self.find(tiaojian)
            data1.update(data)
            data = data1
        # print(self.table_user.update_one.__doc__)
        # self.table_user.update(tiaojian, data)
        # self.table_user.update_many(tiaojian, {'$inc': data})
        # TODO 有一说一，聚合函数每太弄懂
        # set, inc 这些是聚合函数 https://docs.mongodb.com/manual/reference/method/db.collection.updateMany/#std-label-updateMany-example-agg
        self.table_user.update_many(tiaojian, {"$set": data})

    def delete(self, tiaojian: dict):
        self.table_user.delete_one(tiaojian)
