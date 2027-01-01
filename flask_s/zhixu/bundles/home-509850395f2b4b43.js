/* pinyin-pro initials
MIT License

Copyright (c) 2022-present zh-lx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const TextSearch=(()=>{
 const initials="ydkqsxhwzssxqbymgcczqpssqbycdscdqldylybsgjgypzjjfgcclzzbwdwzjljpfyynwjjtmyyzwzhflyppqhgccyhynjqyxxgjx_sdsjnjjsmhml_rxyfsnqsyzzqzgqllyjlgyzssecykyyhqwjssggyxyqyjtwkdjhychmyxjtlxjyqbyxdldwrrjjwysrldzjpcbzjjbrcfjlbczstzfxxthtrqgybdlyccscymmrfcyqzpwwjjyfcrwfdfzqpyddwyxkyjawjffxjpdftzyhhycyswccyqsclcxxwzcxnbgnnxbxlzsqsbsjpysyzdhmdzbqbzcwdzzyytzhbtsyyfzgntnxqywqykbphglxgybfmjebjhhgqtjcysxstkzglyckglysmzxyalmeldccxgzyrjxsdltjzcqkcnnjwhjczzcqljststbnxbtyxceqxgkwjyflzqlyhjqspsfxlfpbysxxxydcczylllsjxfhjxpjbcffyabyxbhczbjyclwlczggbtssmdtjcxpthyqtgljscjfzkjzjqnlzwlslhdzbwjncjzyzsqnycqyrzcjjwybrtwpyftwexcskdzctbxhyzcayjxzcfbzzmjyxxcdczottbzljwfckszsxfyrlnygmbdthjxsqqccsbxrytsyfbjdztgbcnclcyzzpsacyzqscjcshzqydxlbpjllmqxtydzxsqjtzpxlcglqdcwjbhctdjjsfxyejjtlbgxsxjmyjjqpfzasyjncydjxkjcdjszcbartcclnjqmwnqnclllkbybzzsyhqcltwlccrshllzntylnewyzyxczxxgdkdmtcedeqtsyys_d_d__sd_j_hrwnqlybglxhlgtgxbqjdz_yjsjyjcjmrnymgrcjczgjmzmgxmmryxkjnymsgmzzymklfxmbdtgfbhcjykylpfmdxlqjjsmtqgzsjlqdldgjycalcmzcsdjllnxdjffffjczfmzffpfkhkgdpkxktacjdhhzdddrrcfqyjkqccwjdxhwjlyllzgcfcqdsmlzpbjjplsbcjggdckkdezsqcckjgcgkdjtjllzycxklqccgjcltfpcqczgwbjdqydjjbyjhsjddwgfsjgdkccctllpspkjgqjhzzljplgjgjjthjjyjzczmlzlyqbgjwmljkxzdznjqsyzmljlljkywxmkjlhskjgbmclyymkxjqlbmclkmdxxkwyxwslmlpsjqjjqxyqfjtjdxmxxllcrqbsyjbgwy_xggbcyxpjtgpepfgdjgbhbncfjyzjkjkhxqfgqzkfhygkhdkllsdjjxpqykybnqsxqnszswhbsxwhxwbzzxdmndjbsbkbbzklylxgwxjjwaqzmywsjqlcjxxjqwjeqxscwetlzhlyyysdzpyqyzcmtlshtzcfycyxyljsdcjjagyslcllyyysglqqq_ldxzsccccadycjysfsgbfrlszqsbxjpsjwsdrckgjlgdkzjzbdktcsyqpyhstcldj_hmxmcgxyzhjdctmhltxzxylamohyjcltyfbqqjbfbdfehtksqhzywwcnxxcdwhhwgyjlegwdmcwgfjhcsntfydolbyghqwesjpwnmlrydzsztxyqpzgcwhhnxpyhshmdqzxztdppbfyhzhhjyfdzwkgkzbldntsxhqeegzxylzmmzyjzgszxhhkhtxexxwylyapsthxdwhzydpxagkydxbynhxkd_jnmyhylpmgocslnzhkxxlbzzlbmlsfbhhgcgyyggbhscyajtywlxtzqcwzydqdqm_gd_llszhlsjzwfyhqswscelqajynytlsxthazgkzzsdhlacqtwwcdgqqtddyzbcchyqzflxpslzygpzsznglydqtbdlxjtctajdkywnsyzljhhdzcwnxyzywmhychhhxhjkzwsxhdyxlyscqydpclyzwmyp_kxyjlkzhtyhaxqsysgxasmchkdscrswjpwxsgzjlwwschs_hsqnhzsngndaqtbaalzzmsstdqjcjktscjaxplggjhhgoxzcxpdmmhldgtybysjmxhmrzplxjzckzxshflqxctdhxezfchzccdjtcjyxqhlxdhypjqxnlsyydzozjnyxqezysjyayjkypdgxddxsppyzndlthrhhydxzjjhtcxmctlhbynyhmhzllxnamylllpdcppxhmxdkycyrdltxjchhznxzlcclylnzsxzjzzlnn_lwhyqsnjhxyntttkyjpychhyegkcwtwlgqrlggtgtygyhpyhylqyqgcwyqkpyyyttttlhyhlltyttsplkyzxgtwgpydqqzzdqxskcqnmjjzzbxyqmjrtffbtkhzkbjdjjkdjjtlbwfzpptkqtztgpdwntpjyfalqmkgxfdclzfhzclllladpmxdjhlcclgyhdzfgyddgcyyfgydxkssebdhykdkdkhnaxxybpbyyhxccgabdqyjxdmljcsqzllpchbsxgjyndybyqspqwjlzktddtaccbkzdyzypjzqsjnkktknjdjgyepgtlfyqkasdntcyhblgdzhbbydmjragkzyheyybjmcdtyfzjjhgcjpljhldwxjjkytcyksssmtwcttqzlpbszdtwzxgzagyxtywxlhlcpbclloqmmzsslcmbjqsdzkydczxgqjdsmcytzqqlwzqzxssfpktfqmddzdsddtdwfhtdyzjaqjqkypbdjyyxtljhdrqxlxhaydhrjlklytwhllrllrcxylbwsrszzsymkzzhhkyhxksmcsyzgcjpbzbsqlfcxxxnxkxwwmsddyq_ggqmmyhcdcttfgyyhgstttybykjdhkyjbelhdypjqnfxfdqkzhqkzbyjtzbxhfdxbdaswhawajldyjsfhbldnndnqjtjnchxfjsrfwhzfmdrfjyhwzpdjkzyjymfcyznynxfbytfwfwygdbnzzzdnytxzemmqbsqehxfzmbmflzzsrsymjgsxwzjsprydjsjgxhjjgljjynzzjxhgjkymlpeyycxysgqzswhwlyrjlpxslcxmfswwkcctnxnynpnjszhdzeptmmwywxyysywlxjqzqxzdclaeelmcpjpclwbxsqhfwwtffjtnqjhjqdxhwlbyzcfjlnlhyyjldxhhycstdywnrjtxywdrmdrqhwqcmfjdyzmhmayxjwmyzqtxdlmrspwwchajbxtgcypxyyrrclmpamgkqjszyjrmyjsnxtplnbappypylxmyzkynldgyjzczhnlmzhhanqmpgwqtzmxxmllhgdzxyhxkrxycjmffxyhjfsbssqlqxndycannmtcjcyprrnytyqnyymbmsxndlylysljnlqysxhmllyzlzjjjkymzcsfbzxxmstbjgnxyzhlsnmcqscyznfzlxbrnnnylmnrtgzqysatswryhyjzmzdhzgzdwybsscskxsyhytsxgcqgxzzbhyxjscrhmkkbscjjyjymkqhzjfnbhmqhysnjnzybknqmclgqhwlsnzswxkhljhyybqcbfcdsxdldspfzfskjjzwzxsddxjseeegjscssmgclxxhwwyllymwwwgydkzjgggtggsycknjwnjpcxbjjtqtjwdsspjxzxnzxwmelbtfsxtllxcljxjjljsxctnswxlahhhyqrwhsycsqrybyaywjejqfwqcqqcjqgxaldbzzyjgkgxpltqyfxjltpadkyqhpmatldpdzkxmtxybhblefxdleegqdymsawhzmlftwyqxlyqzljeeyxbqqffnlyxrdsctgjgxywlkllxqkcctlhjlqmkkzgcyygllljdzgydhzwxpysjbzjdzgyzzhywyfqytyzszyezklymhjjhtsmqwyzlkyywzcsrkqyqltcxwcdrjalwskzwbdcqyncjsrszjlkcdcdtlzzzacqqwzddxyplxcbqjylzlllqdtzjjyjyjzyxnyyynxjxkgdazwyrdljyyyrjlxlldyxjcykywnqcclddnyyykyckczhjxcclgzqjgjwggcqqjysbzzxyjxj_xjfzbsbdsfnsfpzxhdwztdmpptflzzbzdmyypqjrsdzsqzsqxbdgcpzjwdwcsqzgmzhzzmwwfybpdgphtmjthzsmmbgzmbzjcfzhfzbbzmqcfmbcmcjxlgpnjbbxgyhyyjgptzgzmqbqdcgybjxlwzkydpdymgcftpfxyztzxdzxtgkmtybbclbjaskytssqyymscxfjeglsllszbqjjjaklyldlycctsxmcwfgkkbqxlllljyxtyltyxytdpjhnhgnkbyqnfjyyzbyyessessgdyhfhwtcjbsdzjtfdmxhcnjzymqwsrxjdzjqptqbbsdjggfbkjbxdgqhmgwjjjgdllthzhhyyyyyhsxwtyyyccbdbpypzyccztjpzywcbdlfwzcwjdxxhyhlhwczxjtcclcdpxdjczczlyxjjsjbhfxwpywxzptdzzbdccjhjhmlxbqxxbylrddgjrrctttgytczwmxfytmmzcwjwxjywcskybzqccttqnhxnkxxkhkfhtswoccjybcmpzzykbnnzpbthhcdlsyddytyfjpxyngfxbyqxcbhxcbsxtyzdm_ysnxsxlhkmzxlthdhkghxxsshqyhhcjyxglhzxcsnhekdtgqxqypkdheqtykcnymyyypkqyytjxzlthhqtbyqhxbmyhsqckwwyllhcyylnneqxqwmcfbdccmljggxdqktlxkgnqcdgzjwyjjlyhhqdttnwchhxcxwheszjydjccdbqcdgdnyxzdhcqrxcbmztqcbxwgqwyybxhmbymykdyecmkkyaqyngycslfykkqgyssqyshjgjcnxkzycxsbkyxhyylctycxqthysmgscpmmgcccccmtztasmgqzjhklosjylswtmqsyqkdzljqqyplcycztcqqpbbqjzclpkhqcyyxxdtdddsjcxffllchqxmjlwcjcxtspycxndtjshjwxdqqjckxyamylsjhmlalygxcyydmamdqmlmcznnyybzkkyflmchcmlhxrcjjhsylnmtjggzgywjxsrxcwjgjqhqzdqjdzjjzkjkgdzqgjjyjylxzhxcdqhhhestmhlfsbdjsyyshfyssczqlpbdrfrztzdkyyhsctgkwdqzrkmsynbcrxqbjyfbxpzzedzcjykbcjwhyjbqdzywnyszptdkzpfpbaztklqyhbbzpnbptyzzybhnydcpjmmcycqmzjfzzdcmnlfpbplngqjtbttajzpzbbdnjkljqylnbzqhksjznggqsczkyxchpzsnbcgzkddzqanzgjkdntlzldwjljzlywtxndjzjhxyatncbgtzcsskmnjbjytsrwxcpjwjjtkhtzplbhsnjzsyjbwbzyzlstlsbjhdwwqpslmmfbjdlajyzccjtbnnrzwqxcdslqgdsdpdzhjtqqpsqlyyjzlgnhyzlctcbjtktyczjtqkbpjlgmjzdmcsgpynjzjjyyknhrpwszxmtncszzyxhbyhyzaxywkcjdllckjjtjhgcxdxyjyczbywblwqcglzgjgqrqcczssbcrpcskydznljsqgxssjmecnstjtpbdlthzwhqwqtzexnqczgwesgssbybstscsjccgbfsdqszlccglllzghzqthcnmjgyzaznmckcstjmmzckbjygqljyjppldxrgzyxccsnhshhdznlchzjjcddcbcjxlbfqbczzwpqdnhxljcthqzjgylnlszzpcjdscqqhjqkdxkpbajyemsmjtzdxlcjyryynhjbngzzkmjxltbsllrtpylcsznxjhllhyllqqzqlxymrcwcxsljmczltzldwdjjllnzggjxppskygyggbfzpdkmwghcxmcgdxjmcjsdycabxjdlnbcddygskydqtxdjjyxmsaqazdcfslqxyjsjzylblxxwxqqzbjzlfbblylwdsljhxjyzjwtdjcyfqzqzzdzsxzzqlzcdzfchwspympqzmlpplffxjjnzzylsj_yqzfpfzksywjjjhrdjzzxtxxglghtdxcskyswmmtcwybazbjkshfhgcxmhfqhyxxyzftsjyzbxyxpzlchmzmbxhzzssyfymncwdabazlxktcshhxkxjjzjsthygxsxyyhhhjwxkzxssbzzwwhhcwtzzzpjxsnxqqjgzyzawllcwxzfxgyxyhxmkyydwsqmnjnaycyspmjkhwcqhylajjmzxhmmcnzhbhxclxtjpltxyjhdyylttxfszhyxxsjbjyayrsmxyplckdlyhlxrlnllstyzyyqygyhhsccsmzctzcxhyqfbyyrpbflfqtntszlljmhwtcjqyzwtllmlm_wmbzzs_zrbpdddlgjjbxccsrzqqygwcsxfwzlxccrstdzmcyggdyqsgtjmwljmymmsyhbbjdgyxccpshxnzcsbsjwjgjmppwaffyfnxhydxzylremzgzcyhsszdlljcsqfzxxkptxzgxjjgbmyyysnbtylbnlhpfzdcyfbmgqrrmsszxysgtznnyddzcdgbjafjbdknzblcsszbsgcycjszlmlrszbzzldl_llysxsqcqlyxzlsgkbrxbrbzcycxzjzeeyfgklzlyyhgzsgzlfjhgtgwkraajyzkzqtsshjjxdcyz_yjlzyrzdqqhgjzxsscbtgjbbfrtjxllfqwjgslqtymblpzdxtzagbdhzzrbgjhwnjtjxlksqfsmwlldqysjtxkzscfwjlbxftzlljzllqblcqmqqcgcdfpbbhzczjlpyygjdtgwdcfczqyyyqysrclqzfklzzzgffcqnwglhjycjjszlqzzyjbjzzbpdccmhjgxdqdgdlzq_fgpsytsdyfwwdjzhysxyycjcyhzwpbygxrylybhkjksfxtjjmmckhlltnyymsyxyzpdjjycdycwmdjjkqyrhllqxpsgtlwycljscbxjyzfnmlrgjjtyzbsyzmsjyjhgfzqmsyxrszcwtlrtqzsstkxgqggsptgcdnjsgcqcqhmxggztqydjkzdlbzsxjlhrqgggthqscpyhjhhgnygkggcmjdzllcclxqsftgzslllmlcskccbljzzszmmnytpzsxqhjcjyqxyexzqzcpshgzzysxcdfgmwqrllqxrfztlystctmjcsjjthjnxtnrztzfqrhqgllgcxszzjdjlxcytsjtlnyxhszxcgjzyqpylfhdjsbpcczgjjjqzjqdybssllcmyttmqtbhjqnnygjynqyqmzgcjkpdcgmyzhqllsllclmholzgdylfzsljcqzlylzcjeshnyllqxgjxlyjyyyxnbcljsswcqqcjyllcldqyllzllbnylgqchxyyqoxccqkyjxxhyklksxaqqccqkkkkcsgyxxyqxygwtjohthxpxxxxslcyeychzzcbwqbbwjqzscszsslzylgdesjzwmymcytsdsxxscjpqqsqylyfzychdjdzywcbtjsycjkcyddjlbdjjsodzyqysqkyxdhhgqjyohdyxwgmmmajdybbbppbcmhcbljzsmtxerxjmhqdstpjdcbssmsssthjtslmmtrcplzszmlqdsdmjmqpnqdxcfynnfsdqqyxhyaykqyddlqyyysszbydslntfgtzqbzmchdhczcwfdxtmqqsphqwwxsrgjcwtjtzzqmgwjjrjhttjbbgwzfxjhnqfxxqywyyhyscdydhhqmnmtmmchbszppzzgpmzfollcfwhmmsjzttdhlmyffytzzgzyskjjxqyjzqbhmbzclyghgfmshpcfzsnclpbqsnjyzslxjfpmtyjygbxlldlxpzjypjyhhzcywhjylsjexfsszywxkzjlladyslymqjpwxxhxsktqjezrpxxzghmhwqpwqlyjjqjjzszcfhjlchhnxjlqwzjhbmzyxbdhhypylhlhlgfwlcfyytlhjjcjmscpxstkpnhjxsntyxxtestjctlsslstdlllwwyhdhrjzsfgxssyczykwhtdhwjslhtzdqdjzxxqggyltzphcsqfzlnjtclzpfstpdynylgmjllycqhynsbchylhqyqtmzybbywrfqykjsyslzdyjmpxyyssrhzjnyqtqdfzbwwdwwrxcwhgyhxmkmyyyhmsmzhngcepmlqqmtcwctmhpxjpjjhfxyyzsjzhtybmstsyjdtqqqytlhynbyqzlcxcnzwsmylkfjxlwgbypjytysylymzcktdwlgsmzsylmpwlzwxwqzssazsyxyrhssntsrapccpwcmgdhhqzdzxfjhgzttsbjhgyzlzysmyclllybtyxhbbzjkssdmalhhycfygmqypjycqxjllljgclzgqlycjcctotyxmtmshllwcgfxymzmklpszzcxhhjyslctyjcyhxsgyxckxlzwpyjpdhjwpjpwsqqxlxxdhmrslzcyzwttcxkystzshbsccstplwsscjchjlcgcjssphylhfhhxjsxallnylmzdhzxylsxlwzykcldyahzcmgdyspjtqjzlngjpsjshctsdszlblmssmnyymjqbjhrcwtyydchqljapzwbgqybkfcmjwlzllyylszydwhxpsbcmljpscgbhxlqhyrljxyswxhxzlldfhlslymjlzyflyjycdrjlfsyzfsllcqyqfgjyhyszlylmstdjcyhbzllnwlxxygyyhhmgdhxxhhlzzjzxczzzcyqzfnjwpylcpkpyypmclqkdgxzggwqbdxzzkzfbxxlzxjtpjpttbytszzdwslchzhsltjxhqlhyxxxywzyswtmzkhlxzxzpyhgchkjfsyh_tjrlxfjxptztwhplyxfcrhxshhkjxxyhzjdxjwylhyhmjtbflkhtxcwhcfwjzfpqrxqxcyyyjygrpxgscsxngqchkzdxhflxxhjjbyzwtqxxncyjjymswyjqrmhxzwfqsylzjzgbhynshbgttcsebhxxwxyhhxyxxsqyxmlywrgyqlxbbcljsylfcytjzyhyzawlhorjmksczjxxxyxchcytryxqjddsjfslyltsffyxlmtyjmzjyyyxltzcsxqzlhzxlwyxzhdnlxxhxjcdyhlbrlmbrllaxksllljlyxxlycrylcjcgqcmtlzllcyzzpzpcyawhjjfybdyyzsepckzdqyqpbpcjpdcyzbdbbcyydycnnpjmtmlrmfmmgwygbsjgyksmdqqqztxmkqwgxllpjgtbqcdjjjfpkjkcxbljmswmdtqjxldlppbxcwkcqqbfqjczagzgmykphyyfzykndkzmbpjyxpxthlfpnyygxjdbkxnhhjhzjxstrstldxskzysybmxjlxyslbzyslhxjpfxbqnbylljqkygzmcyzzymccsl_lhzgwfwyxzmwcxtynhjhbyymcysbmhysmhdyshqyzchmjjmzcaahcfjbbhplxtylsxsdjgjdhkxxtxxnbhnmlngsltxmrhnlxqjxmzllyswqgdlbjhdcgjyqyymhwfmjybbbyjmjwjmdpwhxqldyapdfxxbcgjspckrssyzjmslbzzjfljjjlgxzgyxyxlszqyxbexyxhgcxbpldyhwecdwwcjmbtxchxyqxllxflyxlljlssfwdbzcmyjclmsytczbchqekcqbwlcgydblqppqzqfjqdjhymmcxtxdrmjwrhxcjzclqxdyynhyyhrslsrsywwzjymtltllgtqcjzyabtckzcjyccqljzqxalmzyyyzlwdxzxqdlljshgpjfjljhjabcqzdjgthhsstcyjlbswzlxjxrwgldlzrlzqtgsllllzlymxqgdzhgbdbhzpbrlw_x_bpfdwo___hlypc_jcc_dwbzpbzz_cyqxldomzblzwpdwyygdstthcsqsccrsssyslfybbntyjsydfndpthtzzmbbmxlcmyffgtjjqwftmdpjwdnlbzcmmczgbdzlqlfyfhssmjylsdchdzjwjcctljcldtljjcpddpjdssdynndbjlggjzxsxnlycybjjqycbylzcfzppgkcxzdzfztjjfgsjxzbnzyjqttyjwhtyczhymdjxttmpxsplzcdwslshxybzgtfmmcjtacbbmgdkwycyzcdszzyhflyctygwhkjyylsjcxgywjcbllcsnddbtzbsclyzczzssqdllmqyyhfllqllxfdyhabxggnywyypllsdldllbjcyxjzmlhljdxyyqytdlllbbgbfdfbbbjzzmdpjhgclgmjjpgaehhbwcqxaxhhhzchxyphjaxhlphjpgpzjqcqzgjjzzgzdmqyybdzphyhybwhazyjhykfgdpfqsdlzmljxjpgalxzdaglmdgxmmzqytxdxxpfdmmssympfmdmmkxksyzyshdzkjsysmmzzzmsydnzzczxbplstmddnmxckjmztyymzmzzmsqhhdccjemxxkljstgwlsqlyjzllsjssdbpmhnlyjczyhmxxhhzcjmdhxtkgrmxfwmcgmwkdcksxqmmmfzzydkmsclcmpcgmwspxqpzdsslcjkyxtwlgjyahzjgzqwcsnxyhmmpmlkjxmhlmlgmxctkzmjjyszjsyszhsyjzjcdajzybsdqjzgwzkgxfkdmsdjlfmehkzqkjpeypzyszcdwyjffmzjylttdzzefmzlbnpplplpbpszalltylkckqzkgenqlhagyxydpxlgsxqqwq_kxqclhyxxmlyccwlymqysky_hlcjnszkpyzkcqzqljbdhdjhlasqlbydwqlwdnbqcryddztjybkbwszdxdtnpjdtctqdfxqqmgnseclstbhpwslctxxlpwydzklzygzcqapllkccylbqmqczqcljslqzdjxldthpjqdljjxzqdjyzhkzljcyqdyjppypeakjyrmpcbymcxkllzllfqpylllmbsgjcysslrsysqtmxyxqqzbdzrysyztffbzzsmzqhzssccmlyxwtpzgxzjgzgsjsgkddhtqggzllbjdzlcbchyxyzhzfyxxyzymsdbzzyjgtsmtfxqyxjssdgslnmdlrytzlryylxqhtxsrtzcgzxbnqqzfhykmzjbzymkbpnlyzpblmcnqyzzdsjzhjctshhyzzjrdyzhnfxglfxslkgjtctssyllgzrzbbjzzklpkbczyslxyxbjfpnjzzxcdwxzyjxzzdjjgggrsrjkmsmzjlsjywqs_yhqjsxpjztzlsnshrnypjtwchklbsrzlcxwjqxqkysjycztlqzybbybwkjqdwwyzcytjcjxckcwdkkzhsgkdzxwwyyjqyytcytdjlxwkcckklcclzcqqdzlqlcsfqchqhsfsmqzzllbjjzbsjhtsjdysjqjpdlzcdcwjkjzzlpycgmzwdjjbsjqzsyzyhhxcbbjydssddzncglqmbtsfcbfdzdlznfgfjgfsmptjqlmblgqcyyxbqkdjjqsrfkztjdhczklbsdzcfytplljgjhtxzcsszzxstcygkgckgyoqxjplzpbbgtgyjzgczjszlbjlsjfzgkqqjcgyczpzqtldxrjxbsxxpzxhszyclwdxjjhxmfczpfzhqhqmqgkylyhtycgfrzgnqxcgpdlbzcsczqlljblhbdcypzzppdymtzsgyhckcpzjgslclnscdsldzxbmsdlddfjmkdjdhslzxlszqpqpgjllybdszgqlbzlslkyyhzttncjyqtzzfszqztlljtyyllqllqyzqlbdzlslyyzymdfszsnhlxznczqzbbwskrfbcyzmthblgjpycnzcstlxshtzcyzlzblfeqhlxflcjlyljqcbzlzjghsstbrmhxzhjzclxfnbgxgtqjcztmsfzkjmssnxljkbhszxntnlzdntlmsjxgzjgjczxyhyhwrwwqnztnfjscpzshzjfyrdjsfscjzhjfzqzchzlxfxsbzqlzsgyfttdcszxzjbqmszkjrhxjzcgbjkhcggtjkjqglxbxfgtrtylxjxgdtsjxhjzjjcwzlcqsbtxhqgxtxxhxftsdkfjhzyjfjxrzcdlljcqsqqzjwqxswqtwgwbzcgcllqzbclmqjtzgzxzxljfrmyzflxyszxxjkxrmjdzdmmyxbsqbhgzmwfwtgmxlzbyytgzyccdxyzxswg_yjyznbgpzjcqsyxcxrtfyzgrhztxszzthcbfclsyxzlzqmzlmplmxzjssflbysmyqsxjzxrxsqzzzssljflczjrcrxhhzxqwdshxsjjhqcxjbdynsysxjbqlpxzzpymlxzkyxlxcjlcycrxzzlldlllsjyhzxhyjwkjrwyhcpsgnrzlfzwfzznsxgxflzsxzzzbfcsyjdbrjkrdhhgxjljjtgxjxxstjtjxlyxqfcsgswmsbctlqzzwlzzkxjmltmjwhsddbxgzhdlbmyjfrzfsgclyjbpmlysmsxlszjqqhjzfxgfqfqbpxzgyyqxgztcqwyltlgwwwwhwlfsfgzjmgmgbgtjfsyzzgzyzaflsspmlbflcwbjzcljjmzlpjjlymqdmylyfbgygqzmlyzdxqyxrqqqhsxyyqqygjtyxfsfsllgnqcyhycwfhcccfxbylypllzqxxxxxkqhhxshjzcfdsczjxcpzwhhhhhapylhalpqafyhxdyllkmzqgggddesrenzltzgchyppcsqjjhclljtolnjpzljlhymheydydsqycddhgzpndzclzywllznteytgxlhslpjjbdgwxpcdntjcklkclwkllcasstknzdnqnttlyyzssysszzryljqkcgbhhcrxrzydgrgcwcgzhffbppjfzynakrgywyqpqxxfkjtszzxswzddfbbqtbgtffznpzfpzxzpjszbmqhqcyxyldkljnypkygggdcjxxeahpnzgztzcmxcxmmjxnkszqnmnlwbwwxjjrhclstmcsjdzcxxtpcnpdtnnpglllzcjlspblpgjcdtnjnlyyrszffjfqwdpgzdwmrzcclodaxnssnyzrestyjwjyjdbcfxnmwttbqlwstszgybljpxglboclgpcbjftmxzljylzxcltpnclckxtfzjswcrxsfyszdkntlbyjcyjllstgqcbxnwzxbxklylhzlqzlnzcqwgzlgzjncjgcmnzzgjdzxtzjxycyycxxjyyxjjxsssjstssttppghtcsxwzdcsyfptfbchfbblzjclzzdbxgcxlqpxkfzflsyltywbmnjhskbmddbcysccldxycddqlyjjhmqllcsgljjsyfpyycayldjantqjpwycmmgqyysxdhqmzhszxpftwwzqswqrfkjlxjqqyfbrxjhlfwjgzyqacmyfrhccybyqwlpexcczsdyrlttdmqlykmbbgmyyjprkznpbsxyxbhyzdjdnghpmfsgbwfzmfqmmbzmzzcjjlcnyxyqgmlrygqccyhzlwjgcjchgmcjjfyzzjhycfrrcmtzqzxhfqgdjxccjeaqcrjyhpljlszdjrbcqhqdzrhylyqjsymhzydwldfryhbbydtssccwbxglpzmlzztqsscpjmmxjcsjytycwhycjwynsxlpemwjnmkllswtxhyyy_cmmcwjdqdjzglljwjnkhpzggflccsczmcbltbhbqjxqdjpdjqtghglfqawbzyzjltstdhqhctcbchflqmpwdshyytqwcnztjtlbypbpdyyyxsqkxwyyflxxncwcsybmaelykkjmzzzbrxyaqjfljpfhhhxtzzxsgqqmhspgdzqwbwpjhzjdyjcqwzkthxsqlzyymysdzgrxckkhjlwpysyscsyzlrmlqsyljxbcxtlhdqzpcycykpppnsxfyzjjrcemhszmsxlxglrwgcstlrsxbygbzgztcpldjlslylymdtmtzpalcxpxjcjwtcyyzlblxbzlqmyljpghdslssdmhmbdczsxwhamlczcpjmcnhjyjnsygchskqmzzqdllkablwjqsfmocdxjrrlyqzhjmybyqlrhetfjzfrfksryxfjdwdsxxswsqjyslyxwjhsnlxyyxhbhawhhjcxwmyljcsqlkydttxbzsxfdxgxsjkhsxxybssxdpynzwrptjzczenygcxqfjykjbdmljcmqqxloxslyxxlylljdzbtymhbfsttqqwlhogyblscalzxqlhtwrrqhlstmypyxjjxmqsjpnbryxyjllyqylthylqyfmlgljdmllhfzwkzhljmlhljklj_tlqxylmbhhlnlsxqchxcfxxlhyhjjgbyzzkbxscqdjqdsxjzsygzhhmgsxcsymxfebcqwwrbpyyjqtyqcyjhqqzyhmwffhgzfrjfcdbxndqyzpcykhjlfrzgpbxzdbbgzqstlgdtylcqmgchhmfywlzyxkjlypjhsywmqqgqzmlzjnsqxjqsyjtcbehsxfssfxzwfllbcyyjdytdthwzzfjmqqyjlmqsxlldttkhhybfpwdyysqqrnqwlgwdebdwcyygcdlkjxtmxmyjsxhybrwfymwfrxyymxysctzzdfykmldhqdlwyqnlcryjblpsxcxywlsbrrjwxhqybhtydnhhgmmywytzcsqmdssccdalwztcpqpyjllqzyjswxwzzmmglmxclmxczmxmzsqtzppjqblpgxjzhbljjhycjsnxwcxsccdlxsyjdcqcxslqyclzxlzzxmxqrjmhrhzjphmfljlmlclqnldxzlllfypngjysxcqqdcmqjzzxhnpnxzmekmxxykyqlxsxtxjxyhwdcwdzhqyybgybcyscfgfsjnzdrzzjzxrzrqjjymcanhrjtldbpyzbstjhxxzypfdwfgzzrpymtngxzqbyxmbbfcckrpjjbjegrzgyclkhzdxkknsjkcljspjyyzlqqjybzssqlllkjbcbktylccddblsppfylgydtzjyqggkqttfcxbdkdxxhybbfytyhbclpdytgdhryrnjsbtcsnyjqhklllzslydxxwbcjqsbxbfjzjcjdzfbxxbrmlazgcsnclbjdstblfrz_swsbxbcllxxlzdjzsjpylyxyyfqf_fbhjjjgbygjpmmmpssczjmtlyzjxswxtyledqpjmygqzjgdjlqjwjqllsdgjgygmscljjxdtygjqjqjcjzcjgdzdshqgsjggcjhqxsnjjzzbxhsgzxcxyljxyxyydfqqjhjfxdhctxjdrxysqtjxyefyyssyxjxncyzxfxcsyszxyyschshxzzzgzzzgfjdldylnpzgyjyztyqzpbxqbdztzczyxxyhhscxshcggqhjhgxwsctmzmlhyxgebdylzkkwytjzrclekestdbcykqqsayxcjxwwgsbhjszydhcsjkqcxswxfctynydpzcczjqtzwjqdzzzqzljchlsbhbydxpsxshhezdxfptjqyzzxhyaxncfzyyhxgnxmywxtzsjbkhhgymxmxqcxtsbcqsjyxhtyylybcqlmmszmjzjllcogxzaajzyhjmchhcxzsxzdznleyjjzjbhzwzzsqtjpsxztdsxjjjznyazphhyysrrqdthzhayjyjhdzjzlswclybzyecwcycrylcxnhzydzydyjdfrjjhtrsqtxyxjrjhojynxelxsfsfjzghpzsxzszdzcqzbyyklsgsjhczshdgqgxyzgxchxzjwyqwgyhksseqzzndzfkwysstclzstsymcdhjxxyweyxczaydmpxmdsxybsqmjmzjmtzqlpjyqzcgqhxjhhhxxhlhdldjqcldwbsxfzzyyschtytyjbhecxhjkgjfxbhyzjfxhwhbdzfyzbcapnpgnydmsxhkmmmamlnbyjtmpxyjmcthjbzyfcgdyhwphftgzzezsbzegpbmdskftycmhbllhgpzjxzjgzjyjzsbbqsczzlzccstpgxmjsfdcczjzdjxcybzlfcjsazfgszlybcwzzbyzdzypswyjgxzbdsysxlgzbzfygczxbzhzftpbgzgejbstgkdmfhyzzjhzllzzgjqzlsfdjsscbzgpdlfzfzszyzyzsygcxsntxchczxtzzljfzgqsqyxzjqccccdjcdxzjyqjqcgxztdlgscxzsyjjqtcclqdqztqchqqjzyezzzpbkkdgfcjfztypqyqttyjlmbdktjcpqzjdzfpjsbnjlgyjdxjdzqkzgqkxdlbzjtcjdqbxdjjjstcjnxbxcmslyjcqmtjjwwcjjnjnlllhjcwqtbzqyczczpzzdzyddcyzdzccjgtjfcdprntctjdcqtqndtjnplzbcllctdsxkjzqdpzlbznbtjdcxfczdbccjjltqqpldcgztbbzjcqdcjwynllzlzccdwllxwzlxrxntqjczxkjlsgdfqtddglrlajjtklymkqlldzytdyyjygjwyxdxfrskstcdenqmrkqzhhqkdldazfkypbggpzrebzzykyqspegjjglkqzzzslysywyzwfqznlzhlzhwcgkypqgnpgblplrrjyxcccgyhsfzfwfzywtgzxyljczwhxzjzblfflgskhyjdeyjhlpllllcygxdrzelrhgklzzyhzlyqszzjzqljzflnbhgwlczcfjwspyxnlzlxgccpzbllcxbbbbxbbcbbcrnnzccyrbdsyldcgqyyqxygmqzwtzydyjhyfwdehzdjywlccctzyjjcdedpzdztsy_jhdymbjnyjzlxtsstphndjxxbyxqtzqddtjtdyztgwscszqflshlglbczbhdlyzjyckwtydylbnydsdsycctyszyyebgexhqddwnygyclxtdcystqmygzasccszzddlcclzrqxyyeljsbymxshztembbllyyllytdqyshymrqxkfkbfxnxsbychxbwjyhtqbpbsbwdzylkgzskyghxzjhhxjxgnljkzlyycdclfwfghljgjybxblybxqpqgztzplncybxdjyqydymrbesjyyhkxxstmxrczzywxyhybmcflyzhqyzmqxdbxbzwzmslpdmyckfmzklzcyqyczlhxfzlydqzpzygyjyzmdxdzfyfyttqtchgsfczmlccytzxjcytjmkslpzhysnwllytpzctzzcktxdhxxtqcypksmqccyyazhtjpcylzlyjbjxtpnyljyynrxcylmmnxjsmybcsysslzylljjgyldzdpqhfzzblfndsqkczfyhhgqmrdsxycstxnqqrpyjbfcxdyqfbnxejdgyqbsrcnfyyqpghyjdyzxgrhtkyleqdzntsmgklbsgbpyszbydjzsstjzstxzbhbscsbzczptqfzmqflypybbjgszmxxdjmtsyskkbjtxhjcegbsmhyjzcxtmljyxrzzqscxxqptzhmkdxxxjcljprmyygadyskqlsadhrskqxzxztcxhztlmlwxybwsyctbhjhjfcwzsjwwtkzlxqshlyczjxemplprcgltbzztlzjcyjgdtslklpllqpjmzpapxyzlaktkdnczzbncctdqqzjyjgmctxldgcszlmlhbglkfbnwzhdxphlfmkyclgxdtwzfrjejctzhydxykshwfzcqshknmqqhtchymjdjskhxzjzbzzxympajqmcdbxlsklyynwrtsqgscbpdbsgzwyhtlkssswgzzlyytnxjgmjszsxfwnlsoztxgxlsammlbwldqcylakqcqstmycfjbslxclzjclxxksbzqzlhjphqplsxscgslnhpsfqqxtxjjzlqldxzjjzdyydjnzptfcdskjfsljhylzqjzlbthydgdjfdbyazxdzhzjnhhqbygnxjjqczmlljzkspldsclbblxklelxjlbjycxjxgcnlcqplzlznjtzljgyzdzpltqcssfdmnycxgbtjdcznbgbqyqjwgkfhtnbyqzqgbkpbbyzmtjdytblsqmbsxtbnpdxklemyycjynzdtldykzzxtdxhqshygmzsjycctayrzlpwltlkxslzcggexclfxlkjrtlqjaqzncmbqdkkcxglczjzxjhptdjjmzqykqsecqzdshhadmlzfmmzbgntjnnlhbyjbrbtmlbyjdzxltjlpldlpcqdhlhzlycblcxccjadjlmcmmsshmybhbskkbhrsxxjmxsdznzpxlbbrhgghfchgmsklltsjyycqlcskywyehywhbhqywbawykqldq_tntkhqcgdqktgpkxhcpdhtwtmssyhbwcrwxhjmkmzngwtmlkfghkjyldyycxwhyeclqhkqhttqkhffldxqwytyydesbpkyrzpjfyyzjceqdzzylattbbfjllcxdlmjsdxegygsjqxcwbxsszpdyzcxdnyxpfzqdlyjccpltxlsxyzyrxcyyydylwwndsahjsygyhgywwaxtjzdaxysrltdpssyxfnejdxyzhlxlllzhzsjnyqyqjxyjghzgjcyjchzlycdshhsgczyjgcllnyzcjyyxnfsmwfpylcyllabwddhwdxjmcxztzpmlqzhsfhzynstlldywlslxhymmylmbwwkyxyadtxylldjpybpwfxjmmmllhafdllaflbhhhbqqltzjcqjjdjtffkmmmpymhygdcqrddwrqjxnbysnmzdbxytbjhpybygtjxaahgqdqtmbstqjkbtspkjlxrbeqqhqmjjbdjwtgtbxpgbktlgqxjjjcdhxqdwjlwrfmqgwqhckryswgbtgygbwsdwdwrfhwytjjxxxjyzyslphyypayxhydqqxshxyxeskqhywbdddpplcjlhqeewjksyykdyplfjthkjltcyjhhjttbltzzcdlthqkcjqysteeywkyzyxxyysddjkllpwmcyhqgxyhcrmbxpllnqydqhxsxxwgdqbshyllpjjjthyjkyphthyyktyezyenmdshlcrpqfbgfxzbsbtlgxxjbswyysksflxlpplbbblbsfxfyzbsjssylpbbffffsscjdstzsxtryycyffsyzyzbjtbctsbsdhrtjhbytcxyjeylxcbnebjdsysyhgsjcbxbydfzwgenyhhthjhaxfwgcstbgxklstywmtmbyxjskzsxdyjrcytwxzfhmymcxlznsdjtttxrycfyjsbsdyerxhgjxbbdeynjghxgckgscymblxjmsznskgxfbnbbthfjaafxyxfpxmyfhdttcxzzpxrsywzdlybbktyqwqjpzypzjznjpzjlztfysbttslmptzrtdxqsjehbzylzdhljsqmlhtxtjecxslzzspktlzkqqyfsygywpcpqfhqhytqxzkrsgtgsqczlptxcdyyzssqzslxlzmacpcqbzyxhbsxlzdltcdjtylzjyytpzylltxjsjxhlbmytxcqrblzssfjzztnjydxmyjhlhpblcyxqjqqkzzscpzkswalqsplcczjsxgwwwygyatjbbctdkhxhkgtgpbkqyslbxbbckbmllxdzstbklggqkqlsbkkdfxrmdkbftpzfrtbbmfeeqgxkjpzsstlbztpszqzsjthljqlzbpmsmmsxlqqnhknblrddnhxdkddjcyygyfxgzlgsygmjqgkhbpmxyxlytqwlwgcpbmjxcyzydrjbhtdjyejshtmjsbyplwhlzffnypmhxqhpltbqpfbjwjdbygpnxtbfzjgsdctjshxeawzzylltyybwjkgxghlfkxtjtmszsqynzggswqsphtlsskmclzxyszqqxncjdqgzdlfnykljcjllzlmzznhydsshthxzlzjbbhqzwwycrdhlyqqjbeyfsjxthsrxwjhwpslmssgzttyeyqqwrslalhmjtqjsmxqbjjzjxzyzkxbyqxbjxshzssfglxyxzxfghkzszggylclsarjxhslllmzxelglxydjytlfbhbpnlyzfbbhptgjkwetzhkjjxzxxglljlstgshjjyqlqzfkcgnndjsszfdbctwwseqfhqjbsaqtgypjlbxbmmywxjslzhglzgnyfljbyfdjfrgsfmbyzhqfbwjsyfyjjphzbyyzffwodjrlmftmlbzgycqxcdjygzyyyydytydwegazyhxjlzyyhlrmgrjxzclhneljjthtbwjybjjbxjjtjteekhwslzplpsfazpqqbdlqjjtyyqlyzkdksqjyyjzldqcgjqyzjsycmraqthtejmfctyhypkmhycwjdcfhyyxwshctxrljgjshccyyyjltkttytmxgtcjtzayyoczlylbszywjytsjyhbyshfjlygjxxtmzyyltxxypzlxyjzyzyypnhmymdyylblhlsyygqllnjjymsoycbzgdlyxylcqyxtszegxhzglhwbljheyxtwqmakbpqcgyshhehqcmwyywljyjhyyzlljjylhzyhmgsljljxcjjyclycjbcpzjzjmmylcjlnqljjjlxxjmlszljqlycmmhcfmmfpqqmfxlqmcffqmmmmhmz_fhhjgtthhkhslnchhyqdxtmmqdcydyxyqmyqylddcyyydazdcymdydlzfffmmycqcwzzmabtbyctdmndzggdftypcgcyttssffwbdtzqssystwjjhjytsxxylbyqhwwhxezxwznnqzjzjjqjccchyyxbzxzcyjtllcqxynjycyycynzzqyyyewyczdcjycchyjlbtzyycqwlpgpyllgkdldlgkgqbgychjx________________________________________gdm________________________________________________", phrases={"重庆":"cq","重新":"cx","重复":"cf","重启":"cq","重试":"cs","重建":"cj","重温":"cw","重叠":"cd","银行":"yh","行业":"hy","行情":"hq","行列":"hl","行长":"hz","行家":"hj","同行":"th","工行":"gh","建行":"jh","农行":"nh","中行":"zh","邮储银行":"ycyh","音乐":"yy","乐器":"yq","乐队":"yd","乐谱":"yp","乐曲":"yq","声乐":"sy","长大":"zd","成长":"cz","校长":"xz","家长":"jz","院长":"yz","部长":"bz","队长":"dz","组长":"zz","厂长":"cz","站长":"zz","会长":"hz","厦门":"xm","朝阳":"cy","便宜":"py","调整":"tz","调研":"dy","调查":"dc","调度":"dd","调用":"dy","调试":"ts","传记":"zj","单于":"cy","会计":"kj","区块链":"qkl","角色":"js","睡觉":"sj","还原":"hy","归还":"gh","还书":"hs","重构":"cg","重置":"cz","重装":"cz","重做":"cz","重命名":"cmm","重写":"cx","分行":"fh","央行":"yh","招行":"zh"}
 const phrase=new RegExp(Object.keys(phrases).sort((a,b)=>b.length-a.length).join('|'),'g')
 const normalize=value=>String(value??'').normalize('NFKC').toLowerCase()
 const cache=new Map()
 let length=0
 function shorthand(text){
  if(cache.has(text))return cache.get(text)
  const key=text.replace(phrase,w=>phrases[w])
   .replace(/[一-鿿]/g,c=>initials[c.charCodeAt(0)-0x4e00])
   .replace(/[ \t·•—-]+/g,'')
  // Bound retained notebook text and keep the index in this tab only.
  if(text.length<=32000){
   while(cache.size>=6000||length+text.length>600000){
    const oldest=cache.keys().next().value
    length-=oldest.length
    cache.delete(oldest)
   }
   cache.set(text,key)
   length+=text.length
  }
  return key
 }
 function rank(value,term){
  const text=normalize(value),q=normalize(term).trim()
  if(!q||text===q)return 0
  if(text.startsWith(q))return 1
  if(text.includes(q))return 2
  if(!/^[a-z0-9]+$/.test(q)||!/[一-鿿]/.test(text))return Infinity
  const key=shorthand(text)
  return key===q?3:key.startsWith(q)?4:key.includes(q)?5:Infinity
 }
 return {normalize,rank,has:(value,term)=>rank(value,term)!==Infinity}
})()
const includesText=TextSearch.has

;// All numeric instants are Unix milliseconds. Shift UTC fields, never the system timezone.
const SunClock=(()=>{
 const rad=Math.PI/180, day=86400000, cst=8*3600000
 const two=n=>String(n).padStart(2,'0')
 function parts(ms){
  let d=new Date(ms)
  return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()]
 }
 const date=a=>a.slice(0,3).map(two).join('-'), clock=a=>a.slice(3).map(two).join(':')
 const asLunar=a=>Solar.fromYmdHms(...a).getLunar()
 // USNO, Computing Approximate Solar Coordinates. Difference in degrees -> seconds.
 function equation(ms){
  const D=(ms-Date.UTC(2000,0,1,12))/day
  const q=(280.459+.98564736*D)%360,g=(357.529+.98560028*D)*rad
  const L=(q+1.915*Math.sin(g)+.020*Math.sin(2*g))*rad
  const e=(23.439-.00000036*D)*rad
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/rad
  return (((q-ra+900)%360)-180)*240
 }
 const signed=n=>(n<0?'−':'+')+two(Math.floor(Math.abs(n)/60))+'′ '+two(Math.abs(n)%60)+'″'
 const coord=n=>Math.abs(n).toFixed(4)+'° '+(n<0?'W':'E')
 function calc(ms,place,rule='midnight'){
  if(!Number.isFinite(place.lon)||Math.abs(place.lon)>180)throw Error('经度超出范围')
  const lng=(place.lon-120)*240, eot=equation(ms), offset=(lng+eot)*1000
  const beijing=parts(ms+cst), solar=parts(ms+cst+offset)
  // The solar term is an absolute instant. Only day and hour follow the local solar clock.
  const civilLunar=asLunar(beijing), sunLunar=asLunar(solar)
  const pillars=[civilLunar.getYearInGanZhiExact(),civilLunar.getMonthInGanZhiExact(),
   rule==='zi'?sunLunar.getDayInGanZhiExact():sunLunar.getDayInGanZhiExact2(),sunLunar.getTimeInGanZhi()]
  const midnightShift=Math.round((Date.UTC(solar[0],solar[1]-1,solar[2])-Date.UTC(beijing[0],beijing[1]-1,beijing[2]))/day)
  const prev=civilLunar.getPrevJieQi(false)
  const first=prev.getSolar()
  const begin=Date.UTC(first.getYear(),first.getMonth()-1,first.getDay(),first.getHour()-8,first.getMinute(),first.getSecond())
  const next=civilLunar.getNextJieQi(false).getSolar()
  const end=Date.UTC(next.getYear(),next.getMonth()-1,next.getDay(),next.getHour()-8,next.getMinute(),next.getSecond())
  const scene=LunarUtil.JIE_QI.indexOf(prev.getName())*3+Math.min(2,Math.max(0,Math.floor((ms-begin)/(5*day))))
  return {scene,begin,end,ms,city:place.city,lon:place.lon,longitude:coord(place.lon),solarDay:date(solar),civilDay:date(beijing),
   solarTime:clock(solar),civil:clock(beijing),lng:Math.round(lng),eot:Math.round(eot),delta:signed(Math.round(offset/1000)),
   difference:Math.round(offset/1000),midnightShift,term:prev.getName(),hour:pillars[3][1]+'时',
   civilLunar:civilLunar.getMonthInChinese()+'月'+civilLunar.getDayInChinese(),
   lunar:sunLunar.getMonthInChinese()+'月'+sunLunar.getDayInChinese(),pillars,rule}
 }
 return {calc,parts,equation,signed,coord}
})()

;
'use strict'
const {account,seed,themes}=JSON.parse(document.getElementById('zx-data').textContent)
const images=["/_zx/art/lake-25c5c5a3dc234a4d.webp","/_zx/art/forest-9dbd7c70ca492d12.webp","/_zx/art/sunset-366a233a44f9f10c.webp","/_zx/art/night-3ea36089626ec2eb.webp","/_zx/art/cloud-9388c59a4f2612e1.webp","/_zx/art/bridge-2bd213af2b757290.webp","/_zx/art/land7-f14e467263a5aefa.webp","/_zx/art/land8-310244b9b306e0d3.webp","/_zx/art/land9-7b5099e27eeffdae.webp","/_zx/art/land10-03866c417e791620.webp","/_zx/art/land13-2fb8d23558bbd8d1.webp","/_zx/art/land16-c1e22b2068ed0e6d.webp"].map(assetUrl),houArt=["/_zx/hou/0-30f2be43f88f9638.webp","/_zx/hou/1-59be6261d24c3870.webp","/_zx/hou/2-acf963116be2076a.webp","/_zx/hou/3-dc3674c6693d2a99.webp","/_zx/hou/4-bf199e0d0a89949e.webp","/_zx/hou/5-7fe90f389a35d3dd.webp","/_zx/hou/6-dc0d9a20248fa113.webp","/_zx/hou/7-5c195f9604649c89.webp","/_zx/hou/8-fa6c9f9ca1f8f074.webp","/_zx/hou/9-ea8c38517b115f1d.webp","/_zx/hou/10-969886761b8195d7.webp","/_zx/hou/11-7beb91678b0403f4.webp","/_zx/hou/12-5a92929df0dd6a76.webp","/_zx/hou/13-5c789fb50f5d1dbc.webp","/_zx/hou/14-33d3d6518d1c024b.webp","/_zx/hou/15-2992e43d16810f73.webp","/_zx/hou/16-3e99885319d7f4ef.webp","/_zx/hou/17-5a7ce788e830293b.webp","/_zx/hou/18-8a9f9c77ae7f3105.webp","/_zx/hou/19-347324c943c8e179.webp","/_zx/hou/20-3b39bc833f004551.webp","/_zx/hou/21-637ad4665a0dcf5f.webp","/_zx/hou/22-3a24735c0629c1e5.webp","/_zx/hou/23-1af8f7e5983f66d7.webp","/_zx/hou/24-6ef5077ef1e6aede.webp","/_zx/hou/25-89ada1de3d8fe9b4.webp","/_zx/hou/26-33c190d772e1b536.webp","/_zx/hou/27-e0765f6f2e6ede4d.webp","/_zx/hou/28-a3529b4b56718418.webp","/_zx/hou/29-bb1fd47a25ebb8fb.webp","/_zx/hou/30-da49e4df6111b2f6.webp","/_zx/hou/31-97eb792d6c9595e6.webp","/_zx/hou/32-3839477e6e119103.webp","/_zx/hou/33-f5d62ceeab029062.webp","/_zx/hou/34-846bfba7298175a3.webp","/_zx/hou/35-6dce13702d0d0c09.webp","/_zx/hou/36-e86f112d7b79fcb3.webp","/_zx/hou/37-8781d2999036e76f.webp","/_zx/hou/38-21b8cc6d35277a52.webp","/_zx/hou/39-7ef6d52bca87fd80.webp","/_zx/hou/40-68a523c87dac7349.webp","/_zx/hou/41-12b94f1f104f2c49.webp","/_zx/hou/42-226ce64f735977b8.webp","/_zx/hou/43-a4806704492fd462.webp","/_zx/hou/44-2e1453af0147ca14.webp","/_zx/hou/45-1baf1ca39a0d443f.webp","/_zx/hou/46-058debe73a437c89.webp","/_zx/hou/47-74b685499805e26a.webp","/_zx/hou/48-5ed579b361931270.webp","/_zx/hou/49-e244379ee233f96e.webp","/_zx/hou/50-b9eace0ab64bb9e4.webp","/_zx/hou/51-5f2741eff7b7e194.webp","/_zx/hou/52-0cd8eea5a1ffb082.webp","/_zx/hou/53-4eef76e9ed461cc8.webp","/_zx/hou/54-0ab927d2ba21d62e.webp","/_zx/hou/55-6d1b2e5fe2751419.webp","/_zx/hou/56-918338177e5673b3.webp","/_zx/hou/57-d26970e03fdc5c05.webp","/_zx/hou/58-68d01091c053972a.webp","/_zx/hou/59-400ab1f43841f574.webp","/_zx/hou/60-6b4ed0b7d2f6f514.webp","/_zx/hou/61-e26483d48288dd5b.webp","/_zx/hou/62-0723a8485607de6e.webp","/_zx/hou/63-c18ff34ea47bba85.webp","/_zx/hou/64-e5156229c86eac04.webp","/_zx/hou/65-0cf997fe69d5fa59.webp","/_zx/hou/66-759c8bd757608729.webp","/_zx/hou/67-02da2e2c5e5fb4e9.webp","/_zx/hou/68-4afaea46bb561b89.webp","/_zx/hou/69-1efec3dceb7e2acf.webp","/_zx/hou/70-88bcafb369d2f65e.webp","/_zx/hou/71-4a476372bef84ab8.webp"].map(assetUrl)
function assetUrl(s){return s.startsWith('data:')?s:new URL(s,document.baseURI).href}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
const ico=(n,size=18)=>'<svg class="ico" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><use href="#ic'+n+'"/></svg>'
const btn=(a,l,i,c='',v='')=>'<button type="button" class="'+c+'" data-act="'+a+'" data-v="'+esc(v)+'" title="'+esc(l)+'" aria-label="'+esc(l)+'">'+(i?ico(i):'')+(c.includes('iconOnly')?'':'<span>'+esc(l)+'</span>')+'</button>'
const uid=()=>crypto.randomUUID(), key='zhixu10/guest/', names=['湖光','松间','玄微','序','自定'],styleNames=['沉浸风景','宋式山水','节气风景','现代效率','自由布置'],glyphs=['Mountain','Trees','Orbit','LayoutGrid','PanelsTopLeft']
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??d}catch{return d}}
let who='游客', db, pageId, category='', q='', timer, month, selected, scrollTimer
const page=()=>db.pages.find(p=>p.id===pageId)||db.pages[0]
function toast(msg){(mod.open?mod:office.open?office:document.body).append($('#toast'));$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2300)}
function save(){
 queueMicrotask(()=>Study.draw())
 undoMove=null
 if(account)return syncHome.saveDraft()
 try{localStorage.setItem(key+'id',uid());localStorage.setItem(key+'data',JSON.stringify(db));return true}
 catch{toast('浏览器无法保存，改动仅本次有效');return false}
}
function boot(){resetBoard();previewIndex=null;month=selected=null;db=normalizeHome(load('data',{...seed,records:[]}));initSpaces();pageId=Todos.destination(db.landing,true);category=q=oq=section='';followNow=true;hero();panel()}
const branches='子丑寅卯辰巳午未申酉戌亥'
const pad=n=>String(n).padStart(2,'0')
function today(){
 const x=currentSolar(),v=values(x)
 const weekday=new Date(x.ms+CST).getUTCDay()
 return {...v,date:v.date+' 周'+'日一二三四五六'[weekday]}
}
const safe=u=>{try{let a=new URL(u);return /^https?:$/.test(a.protocol)&&!a.username&&!a.password?a.href:''}catch{return ''}}
function paintShortcuts(){
 let links=shortcuts()
 all('[data-link]').forEach((el,j)=>{const item=links[j];el.removeAttribute('title');el.removeAttribute('aria-label');el.innerHTML=(item?compactIcon(item):ico('Plus',19))+'<span>'+esc(item?.title||'添加链接')+'</span>';el.dataset.act='quick';el.dataset.v=j})
}
const outer=()=>'<span class="monogram zx-mark">知序</span>'
function hero(){
 if(!themes[db.theme])db.theme=4
 let t=db.theme,d=t===2?values(currentSolar()):today()
 document.body.dataset.t=t
 $('#mast').innerHTML=outer()+'<div class="switcher">'+names.map((n,i)=>!themes[i]?'':btn('theme',n,glyphs[i],i===t?'active':'',i)).join('')+'</div><div class="right">'+btn('settings','自定义','SlidersHorizontal','tune')+btn('profile',account?'我':'登录','','avatar')+'</div>'
 $('#down').innerHTML='<span>我的面板</span>'+ico('ChevronDown',18)
 $('#view').innerHTML=(themes[t]+extraWidgets(t)).replaceAll('art/lake.webp',images[db.scene]).replace(/\{\{(\w+)\}\}/g,(_,k)=>k==='pillars'?pillarText(d):'<span class="val val-'+k+'" data-val="'+k+'">'+esc(d[k])+'</span>')
 $('#view').style.setProperty('--scale',HomeCanvas.prefs().scale)
 if(t===0){
 $('.t0-sub').textContent=scenes[db.scene]
 $('.t0-poem').textContent=['微光浮水面，远雪静无声','深林人不知，明月来相照','山气日夕佳，飞鸟相与还','星垂平野阔，月涌大江流','明月出天山，苍茫云海间','海上生明月，天涯共此时','云开千峰出，日照万壑明','树隙光如雨，溪声落满山','远林烟未散，幽径入云深','水静山如镜，雪明天欲开','细雨青山外，微岚古涧中','山随碧水转，云向远峰行'][db.scene]
 }
 if(t===2)sceneLabels(d)
 enhanceHero(t)
 for(let el of all('[data-val]')){
 if(HomeCanvas.prefs().hide.includes(el.dataset.val)) el.hidden=true
 if(el.dataset.val==='weather')el.title='示例天气 · 点击自定义修改'
 }
 if(t===2){$('#hourButton').hidden=HomeCanvas.prefs().hide.includes('hour');wireHints();wireSeasonNotes()}
 paintShortcuts()
 let input=$('[data-search]'); if(input){input.placeholder='搜链接、页面和笔记';input.setAttribute('aria-label',input.placeholder)}
 paintPins();HomeCanvas.mount();Study.draw()
}
setInterval(tick,1000)
document.addEventListener('visibilitychange',tick)
const action=(l,a='save')=>'<button class="solid" type="submit" data-submit="'+a+'">'+esc(l)+'</button>'
const groupName=i=>i.group||({note:'笔记',almanac:'历书',link:'收藏'})[i.kind]
function centerTab(){
 const tabs=$('#bar .tabs'),cur=tabs.querySelector('.selected')
 if(cur)tabs.scrollLeft=cur.offsetLeft-tabs.offsetLeft-tabs.clientWidth/2+cur.clientWidth/2
}
function panel(){
 let p=page(),tasks=Todos.active(),custom=account&&Modules.virtual(pageId)
 $('#bar').classList.toggle('is-editing',organizing===p.id)
 $('#bar').innerHTML=btn('up','回到首页','ArrowUp','homeBtn')+'<div class="tabs">'+Todos.tabs()+'</div>'+btn('newPage',account?'添加内容':'新建页面','Plus','iconOnly addPage')+btn('settings',account?'首页设置':'自定义','SlidersHorizontal','iconOnly')
 $('#content').classList.toggle('isTasks',tasks)
 $('#content').innerHTML=custom?'':tasks?Todos.screen():'<div class="heading"><div><div class="eyebrow">'+esc(who)+'<b> / </b>'+pad(db.pages.indexOf(p)+1)+'</div><h1>'+esc(p.name)+btn('pageOptions','管理页面','Settings2','iconOnly')+'</h1></div><div class="tools"><label class="search">'+ico('Search')+'<input id="find" type="search" autocomplete="off" placeholder="搜页面、笔记和待办" value="'+esc(q)+'"><kbd>/</kbd></label>'+boardTools(p)+btn('add','添加','Plus','solid')+'</div></div><div id="results"></div>'
 const desk=mixPanel()
 centerTab()
 if(account){
  Modules.present()
  if(NoteEntry.present()){ $('#content').hidden=true;syncHome.paint();return }
 }
 if(custom){$('#content').hidden=true;syncHome.paint();return}
 if(desk)return; if(!tasks)results()
 else if(account)syncHome.paint()
}
const mod=$('#modal')
function show(title,html,submit,saveLabel='保存'){
 hideHints()
 mod.classList.remove('seasonModal','finder','preferences','tileEditor','layoutEditor');document.body.append($('#toast'))
 mod.innerHTML='<div class="dtop"><h2>'+esc(title)+'</h2>'+btn('close','关闭','X','iconOnly')+'</div><form>'+html+(submit?'<footer>'+btn('close','取消')+action(saveLabel)+'</footer>':'')+'</form>'
 mod.querySelector('form').onsubmit=e=>{e.preventDefault();if(submit&&iconReady(e.target))submit(Object.fromEntries(new FormData(e.target)))}
 if(!mod.open)mod.showModal();mod.scrollTop=0
}
function closeD(){if(!mod.dataset.uploading)mod.close()}
function redraw(msg){const saved=save();closeD();hero();panel();if(office.open){$('#os').value=oq;officeResults()}if(msg)toast(saved?msg:'未能写入本机，改动仅本次有效')}
const field=(name,label,val='',attrs='')=>'<label class="field">'+label+'<input name="'+name+'" value="'+esc(val)+'" '+attrs+'></label>'
const options=(name,label,arr,val)=>'<label class="field">'+label+'<select name="'+name+'">'+arr.map(([key,n])=>'<option value="'+esc(key)+'" '+(key===val?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
function locate(id){let p=containers().find(x=>x.items.some(i=>i.id===id));return [p,p.items.find(i=>i.id===id)]}
function edit(id,kind='link'){
 const requested=consumeCell(boardOwner())
 let [p,i]=id?locate(id):[boardOwner(),{id:uid(),kind,group:office.open&&!['$pinned',''].includes(section)?section:'',icon:kind==='link'?'Link2':'StickyNote'}],link=i.kind==='link'
 show((id?'编辑':'添加')+(link?'链接':'笔记'),
 field('title','标题',i.title,'required maxlength="54" autofocus')+
 (link?field('url','网址',i.url,'type="url" required placeholder="https://"'):'')+
 '<label class="field">内容与备注<textarea name="note" rows="'+(link?2:6)+'" maxlength="5000">'+esc(i.note)+'</textarea></label>'+
 tileFields(i)+
 (id?options('position','页内顺序',p.items.map((x,n)=>[n,'第 '+(n+1)+' 项'+(x===i?'（当前）':'')]),p.items.indexOf(i)):'')+
 '<div class="pair">'+options('page','放入位置',containers().filter(p=>!isMixed(p)).map(x=>[x.id,x.name]),p.id)+field('group','分组',i.group,'list="groups" maxlength="20"')+'</div><datalist id="groups">'+[...new Set(containers().flatMap(x=>x.items.map(groupName)))].map(g=>'<option value="'+esc(g)+'"></option>').join('')+'</datalist><div class="line"><label><input type="checkbox" name="star" '+(i.star?'checked':'')+'> 置顶</label>'+(id?btn('remove','删除','Trash2','danger',id):'')+'</div>',x=>{
 if(!x.title.trim())return toast('请输入标题')
 if(link&&!safe(x.url))return toast('请使用 http 或 https 网址')
 let target=containers().find(z=>z.id===x.page)
 const oldPos=p.items.indexOf(i),pinChanged=!!x.star!==!!i.star
 if(p!==target||!id){p.items=p.items.filter(z=>z!==i);target.items.push(i)}
 else if(x.position!=null){p.items.splice(p.items.indexOf(i),1);p.items.splice(+x.position,0,i)}
 if(pinChanged&&x.star){target.items=target.items.filter(z=>z!==i);target.items.unshift(i)}
 Object.assign(i,tileValues(x),{title:x.title.trim(),note:x.note.trim(),url:x.url,group:x.group.trim(),star:!!x.star})
 if(target!==p)forgetCell(p,i.id)
 if(requested!=null&&target===p){rememberGrid(p);setCell(p,i.id,requested);alignByPosition(p)}
 else if(pinChanged&&i.star&&target.cells)setCell(target,i.id,0)
 else if(id&&target===p&&oldPos!==+x.position)realign(p,ordered(p))
 if(!isFolder(target)&&!office.open)pageId=target.id;category=q=oq=section='';redraw('已保存至「'+target.name+'」')
 });wireEditor(i)
}
function pageEdit(create){
 let p=page(),n=db.pages.indexOf(p)
 show(create?'新建页面':'管理页面',field('title','页面名称',create?'':p.name,'maxlength="18" required autofocus')+(create?'':options('index','页面顺序',db.pages.map((_,i)=>[i,'第 '+(i+1)+' 页']),n)+(db.pages.length>1?btn('deletePage','删除本页','Trash2','danger'):'')),x=>{
 if(!x.title.trim())return toast('请输入名称')
 if((account&&x.title.trim()===Modules.title&&(create||p.id!==Modules.page()))||db.pages.some(z=>z.name===x.title.trim()&&(create||z!==p)))return toast('已有同名页面')
 if(create){p={id:uid(),name:x.title.trim(),items:[]};db.pages.push(p)}else{p.name=x.title.trim();db.pages.splice(n,1);db.pages.splice(+x.index,0,p)}
 pageId=p.id;category=q='';redraw()
 })
}
function confirmD(msg,fn){show('确认删除','<p>'+esc(msg)+'</p>',()=>{fn();category=q='';redraw('已删除')},'确认删除')}
function settings(fromBar=false){
 let widgets={ss:'秒钟',hou:'物候',pillars:'四柱',weather:'天气',date:'日期',lunar:'农历',term:'节气',hour:'时辰',ganzhi:'干支'}
 show('自定义首页',(fromBar&&account?btn('dashboard',Modules.title,'ChartNoAxesCombined','solid'):'')+HomeCanvas.controls()+pinOptions()+'<small>直接拖动首页组件，拖右下角调整大小。手机上长按移动，轻触显示缩放角。</small>'+(account?.presets?'<div class="options">'+names.map((n,i)=>!themes[i]?'':btn('choose',styleNames[i],glyphs[i],i===db.theme?'solid':'',i)).join('')+'</div>':'')+
 (db.theme===0?'<div class="scenes">'+images.map((u,i)=>'<button type="button" class="'+(db.scene===i?'cur':'')+'" data-act="chooseScene" data-v="'+i+'" aria-label="风景 '+(i+1)+'"><img src="'+u+'"></button>').join('')+'</div>':'')+
 '<div class="eyebrow">显示组件 · '+HomeCanvas.deviceLabel()+'</div><div class="checks">'+Object.entries(widgets).filter(([k])=>themes[db.theme].includes('{{'+k+'}}')).map(([k,v])=>'<label><input type="checkbox" name="'+k+'" '+(HomeCanvas.prefs().hide.includes(k)?'':'checked')+'>'+v+'</label>').join('')+'</div>'+
 options('landing','下滑默认打开',[...db.pages.map(p=>[p.id,p.name]),['@todo','待办']],Todos.destination(db.landing))+options('scale','时钟字号',[[.84,'小'],[1,'标准'],[1.1,'大']],HomeCanvas.prefs().scale)+field('weatherText','天气示例文字',db.weather,'maxlength="18" required')+'<small>时间使用北京时间，时辰与四柱按所选地点推算。天气为示例。</small>',x=>{
 applyPins(x);db.landing=x.landing;pageId=x.landing;HomeCanvas.setPrefs({hide:Object.keys(widgets).filter(k=>themes[db.theme].includes('{{'+k+'}}')?!x[k]:HomeCanvas.prefs().hide.includes(k)),scale:+x.scale});db.weather=x.weatherText.trim()||'多云';redraw('首页设置已保存')
 });mod.classList.add('preferences')
}
function up(){scrollTo({top:0,behavior:motion()})}
function motion(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}
function down(){if(pageId==='home')loadDesk();frameApi()?.repaint(); $('#work').scrollIntoView({behavior:motion()})}

// Only bridge the gap between the cover and the panel. Inside the panel,
// keep normal scrolling, including long lists and nested scroll areas.
let coverWheelTail
function setupCoverScroll() {
 const work=$('#work')
 const blocked=()=>HomeCanvas.editing||HomeCanvas.interacting || gesture || document.querySelector('dialog[open]') ||
  (window.visualViewport?.scale ?? 1)>1.01
 const edge=()=>Math.min(work.offsetTop,document.documentElement.scrollHeight-innerHeight)
 let wheelSum=0, lastWheel=-Infinity, locked=false
 // The pointer can cross into the panel iframe during the same gesture.
 coverWheelTail=()=>{
  const now=performance.now()
  if(!locked||now-lastWheel>180)return false
  lastWheel=now
  return true
 }
 let touching=false, startY=null, settleTimer

 function settle(){
  if(touching || blocked() || Study.longCover())return
  const top=edge(), from=startY
  startY=null
  if(scrollY<=1 || scrollY>=top-1)return
  if(from===null) {
   if(scrollY>=top/2)down()
   else up()
  } else if(from>top+2 || scrollY-from>=10)down()
  else if(from<=1 || from-scrollY>=10)up()
  else down()
 }
 function schedule(){
  clearTimeout(settleTimer)
  if(!touching)settleTimer=setTimeout(settle,100)
 }
 window.addEventListener('scroll',schedule,{passive:true})

 window.addEventListener('wheel',e=>{
  if(Study.longCover())return
  if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey ||
     Math.abs(e.deltaY)<=Math.abs(e.deltaX) || blocked())return
  if(e.target.closest('#focusRows')&&$('#focusRows').scrollHeight>$('#focusRows').clientHeight+2)return
  if(e.target.closest('textarea,select,[contenteditable],.season-note,.infoTip'))return
  const now=performance.now()
  if(now-lastWheel>150){locked=false;wheelSum=0}
  lastWheel=now
  // Consume the tail of the same trackpad flick, not the next gesture.
  if(locked){if(e.cancelable)e.preventDefault();return}
  const top=edge()
  if(scrollY>top+1 || (scrollY>=top-1 && e.deltaY>0) || (scrollY<=1 && e.deltaY<0))return
  if(e.cancelable)e.preventDefault()
  if(wheelSum*e.deltaY<0)wheelSum=0
  wheelSum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(Math.abs(wheelSum)<8)return
  locked=true
  startY=null
  if(wheelSum>0)down()
  else up()
 },{passive:false})

 // Let the browser handle touch scrolling and zoom. Decide after the finger
 // lifts, once any native momentum has stopped moving the page.
 window.addEventListener('touchstart',e=>{
  touching=true
  startY=e.touches.length===1 && !blocked()?scrollY:null
 },{passive:true})
 function release(e){
  touching=e.touches.length>0
  if(!touching)schedule()
 }
 window.addEventListener('touchend',release,{passive:true})
 window.addEventListener('touchcancel',release,{passive:true})
}
setupCoverScroll()

function seek(str=''){if(account&&pageId==='notes'&&NoteEntry.search(str))return;if(account&&Modules.virtual(pageId)){showDesk('search',str);return}if(pageId==='home'||(Todos.active()&&db.pages[0].id==='home')){showDesk('search',str);return}if(Todos.active())pageId=db.pages[0].id;category='';q=str;panel();down();$('#find').focus({preventScroll:true})}
function goPage(id){if(id==='home')frameApi()?.go('desk');if(organizing!==id)organizing='';pageId=id;category=q='';panel();if(account&&(id==='notes'||Modules.virtual(id)||id===Modules.page()))$('#work').scrollIntoView({behavior:'instant'});else down()}
function choose(t){if(!themes[+t])return;previewIndex=null;db.theme=+t;save();hero()}
function goLink(i){if(safe(i.url))window.open(safe(i.url),'_blank','noopener,noreferrer')}
function profile(){
 if(account)return syncHome.open()
 show('把布置带到其他设备','<p>当前为游客，改动仅保存在这个浏览器。登录或注册后，可选择带入本机布置。</p><div class="profiles"><a class="solid" href="/login?next=/home">登录</a><a href="/reg?next=/home">创建账号</a></div>')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const a=el.dataset.act,v=el.dataset.v
 const actions={
 seasons:()=>{chooserIndex=previewIndex??currentSolar().scene;chooser()},liveScene,
 pickTerm:()=>{chooserIndex=+v*3+chooserIndex%3;chooser()},pickHou:()=>{chooserIndex=+v;chooser()},
 previewScene:()=>{previewIndex=chooserIndex;closeD();sceneLabels(currentSolar())},
 sceneNext:()=>sceneShift(1),scenePrev:()=>sceneShift(-1),
 phonePreview:()=>HomeCanvas.preview(),arrangeHero:()=>HomeCanvas.start(),down,up,settings:()=>settings(!!el.closest('#bar')),profile,close:closeD,location:locationDialog,records,capture,
 deleteLog:()=>show('删除记录','<p>确定删除这条太阳时记录？</p>',()=>{recordChange({id:v,deleted:true});records()},'删除'),
 office:()=>enterSpace(v,includesText(spaceBy(v).name,q)?'':q),closeOffice:()=>office.close(),officeFilter:()=>{section=v;officeResults();$('#office .g').scrollTop=0},
 theme:()=>choose(v),choose:()=>{choose(v);settings()},chooseScene:()=>{db.scene=+v;save();hero();settings()},
 scene:()=>{db.scene=(db.scene+1)%images.length;save();hero()},
 almanac:()=>{followNow=true;selected=month=highlight=null;let p=db.pages.find(p=>p.items.some(i=>i.kind==='almanac'));if(p)goPage(p.id);else show('时令历书','<div class="calBox"></div>');if(!p)calendar()},
 quick:()=>{let i=shortcuts()[+v];if(i?.kind==='office')launchPin(i.id);else if(i)goLink(i);else showDesk()},
 list:()=>{const p=boardOwner();p.list=!p.list;save();refreshBoard()},
 dashboard:()=>{if(account)Modules.open('monitor')},
 plugin:()=>{if(account)Modules.open(v)},widget:()=>{if(account)goPage(v)},
 filter:()=>{category=v;results()},page:()=>goPage(v),newPage:()=>account?Modules.add():pageEdit(true),pageOptions:()=>pageEdit(false),
 deletePage:()=>confirmD('删除「'+page().name+'」和其中的 '+page().items.length+' 项内容？',()=>{const keep=children(page());db.pages=db.pages.filter(p=>p.id!==pageId);pageId=db.pages[0].id;for(const s of keep)s.parentId=pageId}),
 tasks:()=>{closeD();goPage('@todo')},newTodo:()=>Todos.create(),transfer:()=>TaskTools.transfer(),apiKeys:()=>TaskTools.keys(),add:()=>addMenu(),todo:()=>Todos.start(),fromNote:()=>Todos.fromNote(v),findTodo:()=>Todos.open(v),
 link:()=>edit(),note:()=>edit(null,'note'),edit:()=>edit(v),
 read:()=>{let [,i]=locate(v);if(i.kind==='almanac'){closeD();goPage(locate(v)[0].id);return} Todos.read(i)},
 star:()=>{let [p,i]=locate(v);i.star=!i.star;if(i.star){p.items=p.items.filter(z=>z!==i);p.items.unshift(i);if(p.cells)setCell(p,i.id,0)}save();results();hero();if(office.open)officeResults();toast(i.star?'已置顶':'已取消置顶')},
 remove:()=>{let [p,i]=locate(v);confirmD('确定删除「'+i.title+'」？',()=>{p.items=p.items.filter(x=>x!==i);forgetCell(p,i.id)})},
 addCal:()=>{page().items.unshift({kind:'almanac',title:'时令历书',id:uid(),icon:'CalendarDays'});q='';redraw()},
 removeCal:()=>{if(mod.open){closeD();return}confirmD('从此页移除时令历书？',()=>page().items=page().items.filter(i=>i.kind!=='almanac'))},
 now:()=>{followNow=true;selected=month=null;calendar()},
 prev:()=>calendarMove(-1),next:()=>calendarMove(1),
 day:()=>calendarDay(+v),period:()=>period(+v),
 ...extraActions(v),...boardActions(v),...spaceActions(v)
 }
 actions[a]?.()
})
document.addEventListener('input',e=>{if(e.target.id==='find'){q=e.target.value.trim();results()}})
document.addEventListener('keydown',e=>{
 if(HomeCanvas.editing||mod.open||office.open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target.matches('input,textarea')){
 if(e.key==='Enter'&&e.target.matches('[data-search]')){e.preventDefault();seek(e.target.value.trim())}
 if(e.key==='Enter'&&e.target.id==='find')$('#results .pageResult,#results .folderBtn,#results .visit')?.click()
 return
 }
 if(e.key==='/'){e.preventDefault();if(scrollY<innerHeight*.55)finder();else if(Todos.active())$('#tdSearch')?.focus();else seek()}
 if(e.key==='Escape'&&!hideHints())up()
})
mod.addEventListener('click',e=>{if(e.target===mod){const r=mod.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeD()}})

;
const office=$('#office')
let section='',oq=''
function openOffice(query='',id=spaces()[0]?.id){
 const space=spaceBy(id)
 if(!space)return
 activeSpace=id
 const parent=parentOf(space)
 document.body.append($('#toast'));section='';oq=query;organizing=''
 office.setAttribute('aria-label',space.name)
 office.className='office'+(db.theme===2?'':' light')
 office.innerHTML='<div class="hd"><div class="fl">'+(isFolder(parent)?btn('backSpace','返回上一级','ArrowLeft','iconOnly',parent.id):'')+'<button class="mk" data-act="folderStyle" data-v="'+id+'" aria-label="编辑空间">'+ico(space.icon||'Building2',22)+'</button><div><h2>'+esc(space.name)+'</h2><div class="s" id="total"></div></div></div><div class="fl officeTools">'+boardTools(space)+btn('closeOffice','关闭空间','X','x iconOnly')+'</div></div><div class="bar"><label class="sch">'+ico('Search',17)+'<input type="search" id="os" autocomplete="off" aria-label="搜索空间" placeholder="搜索链接、分组或便笺" value="'+esc(oq)+'"></label><div class="tabs"></div></div><div class="g"></div><div class="ft"><span class="s" id="ocount"></span><div class="fl">'+btn('newSpace','新建空间','FolderPlus','b')+btn('note','新增便笺','NotebookPen','b')+btn('link','新增链接','Plus','b p')+'</div></div>'
 if(!office.open)office.showModal()
 officeResults()
}
function officeResults(){
 const p=currentSpace()
 if(!p)return
 let items=ordered(p),gs=[...new Set(p.items.map(groupName))]
 if(!gs.includes(section)&&section!=='$pinned')section=''
 $('#total').textContent='独立空间 · '+items.length+' 项'
 const tabs=$('#office .tabs')
 tabs.innerHTML=['','$pinned',...gs].map(g=>btn('officeFilter',g==='$pinned'?'置顶':g||'全部',null,'t'+(g===section?' on':''),g)).join('')
 let selectedTab=tabs.querySelector('.on')
 if(selectedTab)tabs.scrollLeft=selectedTab.offsetLeft-tabs.offsetLeft-tabs.clientWidth/2+selectedTab.clientWidth/2
 let arr=items.filter(i=>isFolder(i)?includesText(i.name,oq):(!section||(section==='$pinned'?i.star:groupName(i)===section))&&matchItem(i,oq))
 $('#ocount').textContent=arr.length+' 项'+(oq?'匹配':'')
 renderOfficeGrid(arr)
}
office.addEventListener('input',e=>{if(e.target.id==='os'){oq=e.target.value.trim();officeResults()}})
office.addEventListener('click',e=>{if(e.target===office){let r=office.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)office.close()}})

;
const cities={'成都':104.0665,'重庆':106.5516,'北京':116.4074,'上海':121.4737,'广州':113.2644,'深圳':114.0579,'杭州':120.1551,'武汉':114.3054,'南京':118.7969,'西安':108.9398,'苏州':120.5853,'昆明':102.8329,'长沙':112.9388,'郑州':113.6254,'青岛':120.3826,'天津':117.2,'香港':114.1694,'台北':121.5654,'拉萨':91.1322,'乌鲁木齐':87.6168}
const currentSolar=(ms=Date.now())=>SunClock.calc(ms,db.place,db.rule)
const wx=ch=>LunarUtil.WU_XING_GAN[ch]||LunarUtil.WU_XING_ZHI[ch]
function colored(ch,withLabel=false){
 const element=wx(ch)
 return '<b data-wx="'+element+'" aria-label="'+ch+'属'+element+'">'+ch+(withLabel?element:'')+'</b>'
}
function pillarText(x){
 return x.pillars.map((pair,i)=>'<div><small>'+'年月日时'[i]+'柱</small>'+colored(pair[0])+colored(pair[1])+'</div>').join('')
}
function coloredPairs(x){
 return x.pillars.map(pair=>colored(pair[0])+colored(pair[1])).join('　')
}
function values(x){
 const [,m,d]=x.civilDay.split('-')
 return {...x,...displayScene(x),date:+m+'月'+(+d)+'日',lunar:'农历'+x.civilLunar,
 time:x.civil.slice(0,5),ss:x.civil.slice(-2),ganzhi:x.pillars[0]+'年',weather:db.weather}
}
function solarDetail(x){
 const hour=branches.indexOf(x.hour[0])*2
 const label=selector=>document.getElementById(selector)
 label('hourLabel').textContent=x.hour+' · '+x.pillars[3]
 label('hourRange').textContent=pad((hour+23)%24)+':00 – '+pad(hour+1)+':00'
 label('solarExact').textContent=x.solarTime
 label('placeLabel').textContent=x.city+' · '+x.longitude
 label('solarDate').textContent=x.solarDay
 label('solarLon').textContent=SunClock.signed(x.lng)
 label('solarEot').textContent=SunClock.signed(x.eot)
 label('solarDiff').textContent=(x.difference<0?'慢 ':x.difference>0?'快 ':'')+Math.floor(Math.abs(x.difference)/60)+' 分 '+pad(Math.abs(x.difference)%60)+' 秒'
}
function wireHints(){
 const hints=[['.clockZone','#hourButton','#solarTip'],['.pillarZone','.pillars','#elementTip']]
 for(const [zone,trigger,pop] of hints){
  const root=$(zone),key=$(trigger),tip=$(pop)
  let tapped=false
  const setOpen=open=>{
   if(open){
    $('.season-note')?.hideInfo()
    for(const other of all('.infoTip:not([hidden])'))if(other!==tip)other.hideInfo()
    if(pop==='#solarTip')solarDetail(currentSolar())
   } else tapped=false
   tip.hidden=!open
   if(open)HomeCanvas.placeTip(tip,pop==='#solarTip'?$('.t2-t'):key)
   key.setAttribute('aria-expanded',String(open))
  }
  tip.hideInfo=()=>setOpen(false)
  root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!key.hidden)setOpen(true)})
  root.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')setOpen(false)})
  root.addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse'||key.hidden)return
   if(e.target.closest('[data-act=location]'))setOpen(false)
   else if(tip.hidden&&(e.target.closest('.t2-t,.t2-mt,.pillars')))setOpen(true)
  })
  key.addEventListener('focus',()=>{if(key.matches(':focus-visible'))setOpen(true)})
  key.addEventListener('blur',()=>setOpen(false))
  root.addEventListener('click',e=>{
   if(e.target.closest('[data-act=location],.infoTip')||key.hidden)return
   if(e.pointerType==='mouse'&&!tip.hidden){setOpen(false);return}
   tapped=!tapped
   setOpen(tapped)
  })
  if(key.getAttribute('role')==='button')key.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();key.click()}
  })
 }
}
function hideHints(){
 const open=all('#view :is(.infoTip,.season-note):not([hidden])')
 open.forEach(el=>el.hideInfo())
 return open.length>0
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.clockZone,.pillarZone,.t2-tm')||e.target.closest('[data-act=location]'))hideHints()})
window.addEventListener('scroll',hideHints,{passive:true})
window.addEventListener('blur',hideHints)
function tick(){
 if(document.hidden)return
 const x=db.theme===2?currentSolar():null,v=x?values(x):today()
 all('#view [data-val]').forEach(el=>{const n=v[el.dataset.val];if(el.textContent!==n)el.textContent=n})
 if(x){
 paintScene(x);updateProgress(x);const p=$('.pillars')
 if(p.dataset.key!==x.pillars.join('')+x.term){
  p.innerHTML=pillarText(x);p.dataset.key=x.pillars.join('')+x.term
  $('.elementPairs').innerHTML=x.pillars.map((pair,i)=>'<div><small>'+'年月日时'[i]+'柱</small>'+colored(pair[0],true)+colored(pair[1],true)+'</div>').join('')
 }
 }
 if(db.theme!==2&&$('.addedPillars')&&$('.addedPillars').dataset.key!==v.pillars.join('')){const p=$('.addedPillars');p.dataset.key=v.pillars.join('');p.innerHTML=pillarText(v)}
 if(followNow&&$('.calBox')){
  const live=x||currentSolar()
  if($('.calBox').dataset.live!==live.civilDay+live.scene+live.hour+live.pillars.join(''))calendar()
 }
 if(x&&!$('#solarTip').hidden)solarDetail(x)
 if($('#placePreview')&&mod.open)placePreview()
 if($('#recordLive')&&mod.open)$('#recordLive').textContent=currentSolar().solarTime
}
function placePreview(){
 const f=mod.querySelector('form'),el=$('#placePreview')
 const lon=f.elements.lon.valueAsNumber,city=f.elements.city.value.trim()
 if(!city||!Number.isFinite(lon)||Math.abs(lon)>180){el.textContent='请填写地名和有效经度';return}
 const x=SunClock.calc(Date.now(),{city,lon},f.elements.rule.value)
 el.innerHTML='<div class="line"><span>真太阳时</span><span>'+esc(x.solarDay)+'</span></div><b>'+x.solarTime+'</b><div>'+coloredPairs(x)+'</div><small>经度修正 '+SunClock.signed(x.lng)+'　均时差 '+SunClock.signed(x.eot)+'</small>'
}
function locationDialog(){
 const preset=cities[db.place.city]===db.place.lon?db.place.city:'custom'
 show('选择位置',options('preset','城市参考点',[...Object.keys(cities).map(n=>[n,n]),['custom','自定义地点']],preset)+
 '<div class="pair">'+field('city','显示名称',db.place.city,'required maxlength="12"')+field('lon','经度（东正西负）',db.place.lon,'type="number" step="any" min="-180" max="180" required')+'</div>'+
 '<div class="placePreview" id="placePreview"></div>'+
 options('rule','日柱换日方式',[['midnight','子正换日 · 真太阳时 00:00'],['zi','子初换日 · 真太阳时 23:00']],db.rule)+
 '<small>年柱以立春为界，月柱按交节时刻切换。日柱按所选规则，时柱按真太阳时，晚子时的时干按次日推算。城市经度是参考值，可按实际位置调整。设置仅保存在此浏览器。</small>',x=>{
 if(!x.city.trim()||!Number.isFinite(+x.lon)||Math.abs(+x.lon)>180)return toast('请检查地名和经度')
 db.place={city:x.city.trim(),lon:+x.lon};db.rule=x.rule;redraw('已记住位置 · '+db.place.city)
 },'保存位置')
 const f=mod.querySelector('form'),inputs=f.elements
 f.oninput=e=>{
 const pick=inputs.preset.value
 if(e.target===inputs.preset&&pick!=='custom'){inputs.city.value=pick;inputs.lon.value=cities[pick]}
 if([inputs.city,inputs.lon].includes(e.target))inputs.preset.value='custom'
 placePreview()
 }
 placePreview()
}
function records(){
 const v=currentSolar()
 show('时辰簿','<div class="placePreview"><div class="line"><span>'+esc(v.city)+' · '+v.longitude+'</span><span>'+v.solarDay+'</span></div><b id="recordLive">'+v.solarTime+'</b><small>点击下方按钮，保存当前时刻与四柱。</small></div>'+btn('capture','记下此刻','Bookmark','solid')+
 journalTools()+'<div class="loglist">'+db.records.map(i=>'<article><div class="line"><strong>'+esc(i.city)+' · '+esc(i.solarTime)+'</strong>'+btn('deleteLog','删除这条记录','Trash2','iconOnly',i.id)+'</div><div>'+coloredPairs(i)+'</div><small>真太阳日 '+esc(i.solarDay)+' · '+esc(i.longitude)+' · '+(i.rule==='zi'?'子初':'子正')+'换日<br>北京时间 '+esc(i.civilDay)+' '+esc(i.civil)+'</small></article>').join('')+'</div>')
}
function capture(){
 const v=currentSolar()
 if(db.records[0]?.civil===v.civil&&db.records[0]?.civilDay===v.civilDay&&db.records[0]?.lon===v.lon)return
 recordChange({...v,id:uid()});records()
}

;
// 顺序同 LunarUtil.JIE_QI，每节气一段，随后是初候、二候和三候。
const seasonalNotes=[
 ['冬至','北半球白昼最短的时节。此后，日光一天比一天多，积寒却还在加深。','土里难见蚯蚓。古人想象它们蜷曲如结，在冻土下避寒。','「解」在这里指脱落。麋鹿的旧角在冬日脱落，雪地里便多了一枝形似枯木的角。','地表仍封着薄冰，石隙间的泉眼却泛起波纹。古人由此读出冬深处的一点生机。'],
 ['小寒','冬至后，白昼渐长，地面仍在散热。许多地方在小寒前后迎来一年中最冷的日子。','「乡」通「向」。雁群转头朝北，像是先察觉了日照变长，与雨水时成群北飞相呼应。','树还没发芽，喜鹊已衔来长短不一的枯枝，在高高的枝杈间搭起巢架。','「雊」读 gòu，是雄雉的鸣声。山野草色枯黄，雉鸡的叫声却先响起来了。'],
 ['大寒','二十四节气的最后一站。冰层深厚，风仍凛冽，农家已开始为新一轮春耕做准备。','「乳」在这里指孵育。院外积雪未消，鸡舍里的母鸡已经伏在暖草上孵蛋。','「征鸟」指鹰隼一类猛禽。它们从寒空中急速俯冲捕食，古人用「厉疾」写它们的迅猛。','「腹」指水泽中央。寒意从岸边深入湖心，连开阔水面的冰层也冻得坚实了。'],
 ['立春','春季的起点。北方仍可能有冰雪，向阳处的水声、土色和嫩芽，已经悄悄变了。','东风有了暖意，河湾的冰先从边缘松开。碎冰顺着新露出的水道缓缓漂走。','「蛰」读 zhé。伏在泥土和枯叶下过冬的小虫渐渐活动，还未大批出土。','「陟」读 zhì，意为上升。鱼游近水面，背上像驮着一层尚未化尽的薄冰。'],
 ['雨水','春意渐浓，降水开始增多，一些地方的雪逐渐换成了雨。泥土喝足水，草木才好发芽。','水獭把捕来的鱼留在岸石上，排列的样子像摆放祭品，古人便叫它「祭鱼」。','越冬的雁群动身北返。雨后的田野连成一片，抬头常能见到向远方延伸的雁阵。','枝头的芽鳞松开，地上的新草探头。远看仍是浅褐一片，走近才看得清细小的绿。'],
 ['惊蛰','春雷渐起，土温回升。古人用一声雷惊醒地下小虫的画面，记下春天万物活跃的时刻。','「华」在这里就是花。早春的桃树先开花，叶子还小，隔着河也看得见一片粉霞。','仓庚是黄鹂的古称。柳枝刚披新绿，林间已有清亮婉转的鸟鸣。','春日鹰影渐少，斑鸠多了起来。古人把两种鸟的此消彼长想象成一次变身。'],
 ['春分','太阳直射赤道，南北半球昼夜大致等长。此后北半球白昼长过黑夜，春天走到中段。','玄鸟指燕子。越冬归来的燕子掠过水巷，沿着旧屋檐寻找筑巢的地方。','暖湿空气活跃起来，远山上积起云团。田间传来阵阵低雷，春雨也将到了。','「电」指闪电。暮色中，云缝间突然一亮，映得河面泛白，春天的雷雨渐渐多了。'],
 ['清明','此时春光明朗，草木繁茂。清明也是节日，人们在这个时节祭扫、踏青，走进新绿里。','桐树枝头开出一串串钟形花。画里取的是泡桐，淡紫花序在新叶间格外醒目。','「鴽」读 rú，古书中指鹌鹑一类的小鸟。田鼠藏了起来，草间小鸟渐多，古人便用「化」把两景连在一起。','骤雨过后又有阳光。背对太阳望向还飘着雨的那一侧，有时能看见一道彩虹。'],
 ['谷雨','春季最后一个节气。雨水滋养百谷，田里忙着播种和移栽，春色也从花枝移向水田。','静水边长出细小的浮萍，一点点聚成绿岛。雨滴落下，圆圆的水纹把浮萍推开。','斑鸠立在枝头，边鸣叫边抖开羽翼。春末农事繁忙，鸟鸣也成了田野的报时声。','戴胜头顶一把能开合的羽冠。桑树新叶已茂，黑白相间的翅膀一收，鸟就落上了枝头。'],
 ['立夏','夏季从这里起笔。日照渐强，田野由嫩绿转向浓绿，虫声和藤蔓一起热闹起来。','「蝼蝈」古有不同解释，这里依吴澄的说法画作蝼蛄。入夜，田埂土穴里传出低低的鸣声。','雨后表土温暖湿润，蚯蚓从泥土间钻出。立春时还埋在地下的动静，如今已到了地面。','王瓜是一种野生藤本。细长的卷须攀住篱笆，几片新叶顺势向阳光里伸展。'],
 ['小满','夏熟作物的籽粒渐渐饱满，离完全成熟还有一段时间。麦田里仍留着青色。','「秀」有开花的意思。田边野生的苦菜抽出花茎，一朵朵小黄花冒出草丛。','古人把一些纤弱、喜凉的草称作「靡草」。天气转热，春草渐枯，旁边的夏草却长得正盛。','这里的「秋」指收获。麦穗由青转黄，虽然正值初夏，麦子自己的秋天已经近了。'],
 ['芒种','带芒的麦子要收，晚些的稻秧要栽。收与种挤在一起，田间很少有清闲的时候。','越冬的螳螂卵鞘里孵出小螳螂。它停在麦叶上，两只前足已经像成虫一样折起。','「鵙」读 jú，指伯劳。它喜欢站在开阔处的高枝上，叫声清晰，隔着田也能听见。','反舌是古人对善于模仿鸟声的鸟的称呼。前些日子百般啼啭，到了此时却渐渐安静下来。'],
 ['夏至','北半球白昼最长的时节。此后白昼开始缩短，地面仍在积热，盛暑还在前头。','古人以夏至鹿角脱落对照冬至麋角脱落。不同鹿类换角时间有别，这里沿用古籍里的夏林意象。','「蜩」读 tiáo，指蝉。顺着树荫里的鸣声抬头，才看见贴在树干上的一双透明翅膀。','半夏是草名。林下湿润的土里长出三片一组的叶，淡绿的佛焰苞中伸出一根细长的尾尖。'],
 ['小暑','暑气渐盛。风吹过来已有热意，树荫、墙根和水边成了午后最受欢迎的地方。','风掠过柳梢，稻田涌起层层绿浪。风势虽大，扑面而来的却是一阵暖意。','暑热渐深，蟋蟀从草野移近屋舍，在阴凉的墙脚和砖隙间藏身。','古人用「挚」写鹰搏击的姿态。幼鹰舒展羽翼，从山崖迎风跃起，练习飞翔和捕食。'],
 ['大暑','暑热到了盛时，水汽也很充沛。一边是闷热蒸腾的田野，一边是来得又急又密的阵雨。','夏夜，萤火常在潮湿的腐草间亮起。古人以为腐草化作了萤，发光的其实是萤火虫。','「溽」读 rù，指湿热。雨水浸透泥土，太阳又把水汽蒸起，田埂上热得像笼着一层雾。','午后云团迅速堆高，远山很快隐在雨幕里。「行时」写的是这个时节大雨时常到来。'],
 ['立秋','秋季的开端。暑气常常还在，早晚的风和草叶上的露珠先透露了季节的变化。','风吹过湖边芦苇，带来的凉意和小暑的温风有了分别。最容易感觉到它的是清晨和傍晚。','夜里草叶降温，空气中的水汽凝成一颗颗露珠。晨光斜照，远看泛出一层白。','秋日鸣叫的蝉，在古人听来声音清细而凄切。暑蝉的喧闹渐远，暮色里的虫声格外分明。'],
 ['处暑','「处」有止息的意思。暑热渐退，早晚更凉，许多地方仍会有一段晴热的午后。','鹰在秋空中捕鸟。古人把它陈列猎物的样子比作祭祀，和雨水时的「獭祭鱼」遥相呼应。','「肃」写秋气清冷。山间暑雾散去，远岭的轮廓显得分外清楚，草木也将进入凋落的季节。','「登」指谷物成熟。稻穗日渐沉实，压弯了茎秆，山坡上的梯田一层层转成金黄。'],
 ['白露','昼夜温差拉大，清晨草木上的露水更显眼。北来的雁与南去的燕，写出了同一条迁徙路。','北方繁殖的鸿雁开始南飞。长途飞行之后，第一批雁群落到芦苇丛生的湖荡歇脚。','春分时归来的燕子此刻又要南去了。屋檐下渐渐空下来，河面上还有成群掠过的剪影。','「羞」通「馐」，指食物。枝头果实转红，鸟儿忙着采食，有些还会把食物藏起来过冬。'],
 ['秋分','太阳再次直射赤道，昼夜大致等长。此后北半球夜长昼短，秋天走过一半。','暖湿气流渐弱，许多地方的雷雨减少。云层打开，江面又恢复平静，与春分的第一声雷相对。','「坯」在这里有用泥涂封的意思。准备越冬的小虫把洞口收窄，挡住将来的寒气。','「涸」读 hé。雨量渐少，河水退去，浅滩上的白石露了出来，水道显得更窄更深。'],
 ['寒露','夜更长，露水也带上寒意。深秋的颜色浓了，芦苇、菊花与过境的雁群成了主角。','白露时已有先到的雁群，如今后来的雁也陆续抵达。古人把这些迟来的客人称作「宾」。','秋天海边雀影稀少，滩上却多见带斑纹的蛤壳。古人由花纹相似联想到雀化作蛤，这是物候传说。','百花渐谢，菊花却在凉意中盛开。古人特意写下「黄」字，竹篱边的一抹亮色便有了名字。'],
 ['霜降','秋季最后一个节气。晴冷的夜里，近地面的水汽能在冰冷的草叶上凝华成霜。','古人把豺捕兽备冬时陈放猎物的情景比作祭礼。画里取霜草之上，豺停步眺望山谷的一刻。','树叶转黄，风过时纷纷飘落。走进银杏林，树梢和脚下的小径被染成了同一种颜色。','「咸」是都，「俯」是低伏。虫子藏进落叶、树根和土隙，敛起身体等待冬天。'],
 ['立冬','冬季从这里开始。「冬」也有收尾之意，秋收告一段落，田地逐渐转入休养。','清晨的浅水边先结出一层薄冰，纹路像细小的蕨叶，岸边最后几片红叶也被封在其中。','寒意从水边移到田里。清晨翻耕过的土垄表面发硬，白霜勾出了起伏的线条。','「蜃」在这里指大蛤。古人见野鸡少了、海边多了纹彩相似的贝壳，就想象野鸡入水化成了蜃。'],
 ['小雪','冷空气渐强，部分地区开始飘雪。节气名说的是时令，落不落雪仍要看当地天气。','气温走低，能在阳光下形成彩虹的阵雨少了。古人说虹藏了起来，等到清明再露面。','古人用清气上升、浊气下沉描述冬日天地渐远。画中高云轻薄，山谷里的雾却沉成了一片海。','万物收敛，农人收好一年的粮食，关门御寒。雪后村巷安静，只剩屋顶上缓缓升起的炊烟。'],
 ['大雪','寒意加深，北方积雪的机会增多。看似沉静的山林里，也有动物结伴、草芽破雪而出。','「鹖鴠」读 hé dàn，古书中的寒号之物，具体所指有争议。这里借雪崖岩隙的寂静来写「不鸣」。','古人留意到深冬的虎开始寻偶。积雪的松林中，两行足迹靠在一起，通向山谷深处。','「荔挺」是古书中一种草的名字，与荔枝无关。深雪里露出几根青翠的草芽，冬至也快到了。']
]

;
const sceneSrc=i=>i<images.length?images[i]:houArt[i-images.length]
if(seasonalNotes.length!==24||seasonalNotes.some(([name,...notes],i)=>name!==LunarUtil.JIE_QI[i]||notes.length!==4))throw Error('物候顺序有误')
const scenes=['霞映雪峰','松林暮色','旷野斜阳','星河入夜','雪岭流云','雾海金门','云海初晴','林泉透光','雾入深林','雪峰映湖','雨岚深谷','碧水回环']
let previewIndex=null, chooserIndex=0
function sceneInfo(n){
 const t=Math.floor(n/3),h=n%3
 const term=LunarUtil.JIE_QI[t],stage=LunarUtil.HOU[h],phen=LunarUtil.WU_HOU[n]
 return {n,term,stage,phen,hou:stage+' · '+phen,image:db.scenes?.[n]??(images.length+n),termNote:seasonalNotes[t][1],houNote:seasonalNotes[t][h+2]}
}
function displayScene(x){return sceneInfo(previewIndex??x.scene)}
function paintScene(x){
 if(document.body.classList.contains('floatStudy'))return
 const root=$('#view .t2');if(!root)return
 let ss=displayScene(x)
 if(root.dataset.scene===String(ss.n))return
 root.dataset.scene=ss.n
 $('.season-note')?.sync(ss)
 let land=root.querySelector('.land')
 if(!land){
  land=document.createElement('div');land.className='land';land.setAttribute('aria-hidden','true');root.prepend(land)
 }
 const img=document.createElement('img')
 img.alt='';img.fetchPriority='high';img.decoding='async'
 img.style.setProperty('--y','50%')
 img.style.setProperty('--x',(ss.image<images.length?50:(focusX[ss.n]??50))+'%')
 img.style.setProperty('--zoom','1')
 img.onload=()=>{
  if(root.dataset.scene!==String(ss.n))return
  const old=land.querySelector('img:last-child')
  land.append(img)
  if(old){old.classList.add('retiring');setTimeout(()=>old.remove(),900)}
 }
 img.onerror=()=>{
  if(root.dataset.scene!==String(ss.n))return
  if(!img.dataset.fallback){img.dataset.fallback='1';img.src=images[0]}
  else toast('无法加载画面，请检查首页旁的图片目录')
 }
 img.src=sceneSrc(ss.image)
 // A hint never determines the displayed scene. SunClock remains authoritative.
 if(previewIndex===null&&account?.presets){
  const step=ss.n%3
  const until=step===2?x.end:Math.min(x.end,x.begin+(step+1)*5*86400000)
  try{localStorage.setItem('zhixu/scene/'+account.uid,JSON.stringify({path:new URL(img.src).pathname,until}))}catch{}
 }
}
function chooser(){
 const x=currentSolar(),s=sceneInfo(chooserIndex)

 let row=''
 for(let i=0;i<4;i++){
  row+='<div class="seasonRow"><b>'+'春夏秋冬'[i]+'</b>'
  for(let j=0;j<6;j++){
   const t=(i*6+3+j)%24
   row+=btn('pickTerm',LunarUtil.JIE_QI[t],null,(t===Math.floor(chooserIndex/3)?'selected ':'')+(t===Math.floor(x.scene/3)?'current':''),t)
  }
  row+='</div>'
 }
 let phases=[0,1,2].map(h=>{
  const info=sceneInfo(chooserIndex-chooserIndex%3+h)
  return '<button type="button" data-act="pickHou" data-v="'+info.n+'" class="'+(info.n===chooserIndex?'selected':'')+'"><img src="'+sceneSrc(info.image)+'" alt=""><span>'+info.stage+' · '+info.phen+'</span></button>'
 }).join('')
 show('节气与七十二候','<div class="seasonGrid">'+row+'</div><div class="phaseGrid">'+phases+'</div>'+
 '<div class="seasonRead"><p><b>'+s.term+'</b>'+s.termNote+'</p><p><b>'+s.phen+'</b>'+s.houNote+'</p></div>'+
 options('image','为「'+s.term+' · '+s.stage+'」选风景',[[ -1,'本候原画 · '+s.phen],...scenes.map((n,i)=>[i,n])],db.scenes?.[chooserIndex]??-1)+
 '<small>物候取自传统历书，各地风物有早晚。当前为'+x.term+' · '+sceneInfo(x.scene).hou+'。更换风景只影响选中的这一候。预览期间，四柱和时钟仍显示此刻。</small>'+
 '<div class="line">'+btn('liveScene','回到当下','RotateCcw')+btn('previewScene','全屏预览','Image','solid')+'</div>')
 mod.classList.add('seasonModal')
 mod.querySelector('select').onchange=e=>{
  db.scenes??={}
  if(+e.target.value<0)delete db.scenes[chooserIndex]
  else db.scenes[chooserIndex]=+e.target.value
  save();chooser();if(displayScene(currentSolar()).n===chooserIndex)hero()
 }
}
function liveScene(){previewIndex=null;closeD();hero()}
function sceneShift(delta){
 const x=currentSolar()
 previewIndex=((previewIndex??x.scene)+delta+72)%72
 sceneLabels(x)
}
function sceneLabels(x){
 const live=previewIndex==null
 const nav=$('#sceneNav')
 if(!nav)return
 nav.innerHTML=btn('scenePrev','上一候','ChevronLeft','iconOnly')+btn('seasons',live?'节气风景':'预览中','Image','selectSeason')+btn('sceneNext','下一候','ChevronRight','iconOnly')+(live?'':btn('liveScene','回到当下','RotateCcw','revert'))
 tick()
}
// 横图在窄屏上的视觉重心，按候单独校准。
const focusX={0:34,1:60,3:45,4:42,5:56,6:31,7:46,9:38,10:37,11:48,12:49,14:53,15:38,17:40,19:54,21:33,22:41,25:43,26:43,27:32,28:42,29:53,30:36,31:32,33:43,34:46,35:31,37:44,38:41,39:76,40:34,41:33,42:38,44:21,45:37,46:44,47:45,48:27,49:80,50:25,55:39,58:45,59:44,60:39,62:72,63:38,65:59,69:78,70:39,71:36}
function wireSeasonNotes(){
 const anchor=$('.t2-tm'), keys=[anchor.querySelector('h1'),anchor.querySelector('.t2-hou')]
 const note=document.createElement('div')
 note.className='season-note'
 note.id='seasonNote'
 note.hidden=true
 note.setAttribute('role','region')
 note.setAttribute('aria-labelledby','seasonTitle')
 note.innerHTML='<div class="noteHead"><strong id="seasonTitle"></strong><span></span></div><p aria-live="polite"></p><div class="noteWhen"></div><nav aria-label="预览本节气三候"></nav>'
 anchor.append(note)
 let active=0,delay,pinned=false
 const tabs=Array.from({length:3},(_,i)=>{
  const tab=document.createElement('button')
  tab.type='button'
  tab.innerHTML='<small>'+LunarUtil.HOU[i]+'</small><span></span>'
  tab.addEventListener('click',()=>{
   const x=currentSolar(),cur=displayScene(x).n
   const n=cur-cur%3+i
   previewIndex=n===x.scene?null:n
   active=1
   pinned=true
   sceneLabels(x)
   note.sync(sceneInfo(n))
  })
  note.querySelector('nav').append(tab)
  return tab
 })
 note.sync=s=>{
  keys.forEach((key,i)=>{
   key.setAttribute('aria-label',(i?s.hou:s.term)+'，查看'+(i?'物候':'节气')+'介绍')
   key.setAttribute('aria-expanded',String(!note.hidden&&i===active))
  })
  if(note.hidden)return
  note.querySelector('strong').textContent=active?s.phen:s.term
  note.querySelector('.noteHead span').textContent=active?s.term+' · '+s.stage:'太阳黄经 '+((270+15*Math.floor(s.n/3))%360)+'°'
  note.querySelector('p').textContent=active?s.houNote:s.termNote;updateProgress(currentSolar())
  tabs.forEach((tab,i)=>{
   const name=LunarUtil.WU_HOU[s.n-s.n%3+i]
   tab.querySelector('span').textContent=name
   tab.setAttribute('aria-pressed',String(s.n%3===i))
   tab.setAttribute('aria-label','预览'+LunarUtil.HOU[i]+name)
  })
 }
 const sync=()=>note.sync(displayScene(currentSolar()))
 note.hideInfo=()=>{
  clearTimeout(delay)
  if(note.hidden)return
  pinned=false
  note.hidden=true
  keys.forEach(key=>key.setAttribute('aria-expanded','false'))
 }
 function reveal(i,pin){
  clearTimeout(delay)
  for(const other of all('.infoTip:not([hidden])'))other.hideInfo()
  active=i
  pinned=pin
  note.hidden=false
  sync();HomeCanvas.placeTip(note,keys[i])
 }
 keys.forEach((key,i)=>{
  key.tabIndex=0
  key.setAttribute('role','button')
  key.setAttribute('aria-controls',note.id)
  if(!i&&HomeCanvas.prefs().hide.includes('term'))key.hidden=true
  key.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse')reveal(i,false)
  })
  key.addEventListener('click',()=>{if(pinned&&active===i)note.hideInfo();else reveal(i,true)})
  key.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();key.click()}
  })
 })
 anchor.addEventListener('pointerenter',()=>clearTimeout(delay))
 anchor.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse')delay=setTimeout(note.hideInfo,160)
 })
 anchor.addEventListener('focusout',e=>{if(!anchor.contains(e.relatedTarget))note.hideInfo()})
 anchor.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!note.hidden){
   e.stopPropagation();note.hideInfo();keys[active].focus({preventScroll:true})
  }
 })
 sync()
}

;
// All dates in the calendar are Beijing calendar dates stored as UTC fields.
// Only day/hour pillars and the highlighted shichen follow the selected longitude.
const DAY=86400000,CST=8*3600000
let followNow=true,highlight=null
const stamp=ms=>new Date(ms+CST).toISOString().slice(5,16).replace('-','月').replace('T','日 ')
const dayKey=ms=>new Date(ms+CST).toISOString().slice(0,10)
const matchItem=(i,term)=>[i.title,i.note,i.group,i.url].some(v=>includesText(v,term))
function phase(x){
 const start=x.begin+x.scene%3*5*DAY
 const finish=x.scene%3===2?x.end:start+5*DAY
 const next=sceneInfo((x.scene+1)%72)
 return {progress:(x.ms-start)/(finish-start),start,finish,day:1+Math.floor((x.ms-start)/DAY),next}
}
function phaseText(x){
 const {day,finish,next}=phase(x)
 return '本候第 '+day+' 天 · '+stamp(finish)+' 进入'+(next.term!==x.term?next.term+' · ':'')+next.phen
}
function updateProgress(x){
 const track=$('.v4-vtrack')
 if(!track)return
 const preview=previewIndex!==null
 track.hidden=preview||HomeCanvas.prefs().hide.includes('hou')
 if(!track.hidden){
  const {progress}=phase(x)
  const percent=Math.min(100,Math.max(0,progress*100)).toFixed(2)+'%'
  if(track.style.getPropertyValue('--elapsed')!==percent)track.style.setProperty('--elapsed',percent)
 }
 const label=$('.noteWhen')
 if(label&&!$('#seasonNote').hidden){
  const description=preview?'预览中 · 时钟与四柱仍为此刻':phaseText(x)
  if(label.textContent!==description)label.textContent=description
 }
}
function enhanceHero(t){
 const mast=$('#mast')
 const themes=mast.querySelector('.switcher')
 const right=mast.querySelector('.right')
 const bar=document.createElement('nav')
 bar.className='v4-bar';bar.setAttribute('aria-label','首页工具')
 bar.innerHTML='<div class="v4-theme"><button type="button" class="themeNow" aria-controls="themePop" aria-expanded="false" aria-label="切换主题，当前'+names[t]+'"><i></i>'+names[t]+ico('ChevronDown',13)+'</button></div>'
 themes.id='themePop';themes.hidden=true
 bar.firstChild.append(themes)
 mast.append(bar)
 const toggle=bar.querySelector('.themeNow')
 toggle.onclick=()=>{themes.hidden=!themes.hidden;toggle.setAttribute('aria-expanded',String(!themes.hidden))}
 bar.firstChild.addEventListener('focusout',e=>{if(!bar.firstChild.contains(e.relatedTarget))collapseThemes()})
 if(!account?.presets)bar.firstChild.remove()
 if(t===2){
  const sceneNav=$('#sceneNav')
  bar.append(sceneNav)
  $('.t2-act').remove()
  const title=$('.t2-hou')
  title.insertAdjacentHTML('beforeend','<span class="v4-vtrack" aria-hidden="true"></span>')
  title.hidden=HomeCanvas.prefs().hide.includes('hou')
  $('.pillarZone').hidden=HomeCanvas.prefs().hide.includes('pillars')
  $('.t2-t sup').hidden=HomeCanvas.prefs().hide.includes('ss')
  $('.almanac').hidden=HomeCanvas.prefs().hide.includes('date')&&HomeCanvas.prefs().hide.includes('lunar')
  bar.insertAdjacentHTML('beforeend',btn('records','时辰记录','History','iconOnly'))
  updateProgress(currentSolar())
 }
 bar.insertAdjacentHTML('beforeend','<span class="v4-sep"></span>'+btn('finder','快捷搜索 ( / )','Search','iconOnly'))
 if(t!==2)bar.insertAdjacentHTML('beforeend',btn('records','时辰簿','History','iconOnly'))
 bar.append(...right.children)

 right.remove()
 if(account)syncHome.paint();else bar.querySelector('.avatar').setAttribute('aria-label','登录或注册')
}
function collapseThemes(){
 const pop=$('#themePop')
 if(!pop||pop.hidden)return false
 pop.hidden=true;$('.themeNow').setAttribute('aria-expanded','false')
 return true
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.v4-theme'))collapseThemes()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&collapseThemes()){e.stopImmediatePropagation();$('.themeNow').focus()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!e.isComposing&&!office.open&&!mod.open){
  e.preventDefault();finder()
 }
},true)
function extraActions(v){
 return {finder,openPin:()=>{closeD();launchPin(v)},look:()=>{if(!account?.presets){closeD();show('物候风景','<img class="previewHou" alt="物候风景" src="'+esc(houArt[+v])+'">');return}previewIndex=+v;closeD();if(db.theme!==2){db.theme=2;save()}hero();up()},
  searchBook:()=>{closeD();NoteEntry.find(v)},
  findPage:()=>{closeD();goPage(v)}, findOffice:()=>{closeD();openOffice(v)},
  findNote:()=>{const [p,i]=locate(v);closeD();if(isFolder(p)){enterSpace(p.id,i.title);return}goPage(p.id);if(i.kind==='note')Todos.read(i)}}
}
function finder(){
 collapseThemes()
 show('快捷搜索','<label class="fastBox">'+ico('Search')+'<input type="search" id="fast" placeholder="搜内容或拼音首字母，如 ssj" autocomplete="off" aria-label="快捷搜索" autofocus></label><div id="hits"></div><small>↑ ↓ 选择　回车打开　Esc 收起</small>')
 mod.classList.add('finder')
 const input=$('#fast'), hits=$('#hits')
 let cursor=0
 function draw(){
  const term=input.value.trim(),items=[]
  function add(action,id,title,detail,icon,url){
   const tag=url?'a':'button', attrs=url?'href="'+esc(safe(url))+'" rel="noreferrer noopener" target="_blank"':'type="button" data-act="'+action+'" data-v="'+esc(id)+'"'
   items.push({rank:TextSearch.rank(title,term),html:'<'+tag+' '+attrs+'>'+(typeof icon==='object'?compactIcon(icon):ico(icon,18))+'<strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></'+tag+'>'})
  }
  for(const s of spaces().filter(s=>!isMixed(s))){
   const count=s.items.filter(i=>matchItem(i,term)).length
   if(includesText(s.name,term)||count)add('findSpace',s.id,s.name,term&&count?count+' 项匹配':'打开小窗',s)
  }
  for(const n of db.mix.items){
   const fields=[n.name,n.url,n.text,n.tag,n.group,...(n.tasks||[]).map(t=>t.name)]
   if(term?(fields.some(v=>includesText(v,term))||(/\s/.test(term)&&includesText(fields.join(' '),term))):db.mix.pins.includes(n.id))
    add('openPin',n.id,n.name,'快捷访问',n.kind==='folder'?'FolderOpen':'Link2')
  }
  const list=db.pages.filter(p=>p.id!=='home').flatMap(p=>p.items.map(i=>({p,i}))).filter(({i})=>i.kind!=='almanac'&&(term?matchItem(i,term):i.star))
  list.sort((a,b)=>Number(!!b.i.star)-Number(!!a.i.star))
  for(const {i,p} of list)add('findNote',i.id,i.title,p.name,i,i.kind==='link'?i.url:null)
  if(includesText('待办 今日待办 清单 分类 todo',term))add('tasks','','待办','全部分类','ListChecks')
  if(term)for(const h of Todos.search(term))add('findTodo',h.key,h.title,h.detail,'ListChecks')
  for(const p of db.pages)if(includesText(p.name,term))add('findPage',p.id,p.name,'页面','PanelsTopLeft')
  if(term)for(let n=0;n<72;n++){
   const s=sceneInfo(n)
   if(includesText(s.term+s.stage+s.phen,term))add('look',n,s.phen,s.term+' · '+s.stage,'Image')
  }
  if(term)items.sort((a,b)=>a.rank-b.rank)
  // Opening the finder alone must not fetch the private notebook.
  if(term&&account&&db.pages.some(p=>p.id==='notes')){
   add('searchBook',term,'在随手记中搜索',term,'NotebookPen')
  }
  hits.innerHTML=items.map(i=>i.html).join('')||'<small>没有匹配内容，换一个词试试。</small>'
  hits.style.setProperty('--rows',Math.max(2,Math.min(items.length,9))*48+'px')
  cursor=0;paint();hits.scrollTop=0
 }
 function paint(){
  const rows=hits.querySelectorAll('a,button')
  if(!rows.length)return
  cursor=(cursor+rows.length)%rows.length
  rows.forEach((el,j)=>el.classList.toggle('current',j===cursor))
  rows[cursor].scrollIntoView({block:'nearest'})
 }
 input.oninput=draw
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();closeD();return}
  if(e.key==='Enter'){e.preventDefault();hits.querySelector('.current')?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();cursor+=e.key==='ArrowDown'?1:-1;paint()}
 }
 hits.addEventListener('click',e=>{if(e.target.closest('a'))closeD()})
 input.focus();draw()
}
function calendarDay(n){
 const date=month+(n-1)*DAY
 followNow=dayKey(date-CST)===currentSolar().civilDay
 selected=followNow?null:date
 highlight=null;calendar()
}
function calendarMove(delta){
 const d=new Date(month)
 const y=d.getUTCFullYear(),m=d.getUTCMonth()+delta
 const last=new Date(Date.UTC(y,m+1,0)).getUTCDate()
 selected=Date.UTC(y,m,Math.min(last,new Date(selected).getUTCDate()))
 month=Date.UTC(y,m,1);followNow=false;highlight=null;calendar()
}
function calendar(){
 const box=$('.calBox')
 if(!box)return
 const now=currentSolar()
 if(followNow||selected==null){selected=Date.parse(now.civilDay+'T00:00:00Z');highlight=null}
 const date=new Date(selected),y=date.getUTCFullYear(),m=date.getUTCMonth()
 month=Date.UTC(y,m,1)
 const time=followNow?now.ms:selected-CST+DAY/2
 const x=followNow?now:currentSolar(time),s=sceneInfo(x.scene)
 const length=new Date(Date.UTC(y,m+1,0)).getUTCDate()
 let html=''
 for(let j=1;j<=length;j++){
  const day=Solar.fromYmd(y,m+1,j).getLunar(),term=day.getJieQi()
  const sub=term||(day.getDay()===1?day.getMonthInChinese()+'月':day.getDayInChinese())
  const focus=selected===month+(j-1)*DAY
  html+='<button type="button" data-act="day" data-v="'+j+'" aria-pressed="'+focus+'" class="'+(focus?'today ':'')+(term?'jie':'')+'" style="'+(j===1?'grid-column-start:'+(1+new Date(month).getUTCDay()):'')+'">'+j+'<small>'+sub+'</small></button>'
 }
 const {progress}=phase(x)
 const intro=followNow?'此刻':'北京 12:00'
 const head='<div class="calTop">'+btn('prev','上月','ChevronLeft','iconOnly')+'<b>'+y+' 年 '+(m+1)+' 月</b>'+btn('next','下月','ChevronRight','iconOnly')+'</div>'
 const body='<div class="days">'+'日一二三四五六'.split('').map(n=>'<small>'+n+'</small>').join('')+html+'</div>'
 const shown=sceneSrc(s.image)
 const span=phase(x)
 const timing=stamp(span.start)+' 至 '+stamp(span.finish)
 const cover='<button class="v4-banner" data-act="look" data-v="'+s.n+'" aria-label="在首页预览'+s.phen+'"><img alt="" src="'+shown+'"><span class="stamp">'+s.stage+'</span><span class="v4-bannerText">'+s.term+' · '+s.phen+'</span>'+ico('ArrowUpRight')+'</button>'
 const caption='<div class="v4-meta">'+x.civilDay+'　'+intro+' · 农历'+x.civilLunar+'</div><div class="v4-hprog"><i style="width:'+progress*100+'%"></i></div><p class="v4-desc">'+s.houNote+'</p><small>本候　'+timing+'（北京）</small>'
 const solar='<div class="v4-local">'+esc(x.city)+' · 真太阳时辰　'+x.hour+'　'+x.pillars[3]+'</div><div class="hours">'+[...branches].map((b,i)=>'<button type="button" data-act="period" data-v="'+i+'">'+b+'</button>').join('')+'</div><p id="period"></p>'
 box.innerHTML='<div class="cal">'+head+body+'<div class="line">'+btn('now','今天','Calendar')+btn('removeCal',mod.open?'关闭':'移除历书',mod.open?'X':'Trash2')+'</div></div><div class="reading">'+cover+caption+solar+'</div>'
 box.dataset.live=now.civilDay+now.scene+now.hour+now.pillars.join('')
 period(highlight??branches.indexOf(x.hour[0]),false)
}

function period(i,manual=true){
 if(manual)highlight=i
 $('#period').textContent=branches[i]+'时　'+pad((i*2+23)%24)+':00 – '+pad(i*2+1)+':00 · 按真太阳时'
 all('.hours button').forEach((b,k)=>b.classList.toggle('now',k===i))
}

;
// One ordered collection per desktop. The space occupies a slot without copying its contents into the page.
let organizing='',undoMove=null
const homePage=()=>db.pages.find(p=>p.id==='home')||db.pages[0]
const boardOwner=()=>office.open?currentSpace():page()
const isFolder=i=>!!i?.parentId
const palette=[
 ['松石','#227f76'],['靛蓝','#496fc4'],['朱砂','#bc5843'],['丁香','#8260be'],
 ['琥珀','#b47732'],['海青','#2089b2'],['胭脂','#b5517b'],['竹青','#56854d'],['墨色','#536079']
]
const iconList='BookOpen PanelsTopLeft ReceiptText ChartNoAxesCombined Files Brain CalendarClock Table2 ClipboardList BookText Layers ListChecks Network Waves Orbit Link2 StickyNote Building2 Star Heart CloudSun Moon Zap Globe Mail Image Camera CodeXml Terminal Bot Coffee Gamepad2 Headphones ShoppingBag Bookmark Music Mountain FolderOpen'.split(' ')
const initialTones={i3:1,i5:4,i8:0,i2:3,i11:5,i15:2,i6:7,i9:1,i4:6,i21:4,i24:0,i13:0,i10:3,i31:5,i32:2,office:4}
const toneOf=i=>i.tone??initialTones[i.id]??(i.kind==='note'?4:1)
const tileSize=i=>i.size||(isFolder(i)?'2x1':'1x1')
const ink=i=>palette[toneOf(i)]?.[1]||palette[0][1]
function resetBoard(){organizing='';undoMove=null}
function boardTools(p){
 return '<div class="boardTools">'+btn('list',p.list?'图标视图':'列表视图',p.list?'LayoutGrid':'List','iconOnly')+btn('layout','桌面外观','Palette','iconOnly')+
 btn('arrange',organizing===p.id?'完成':'整理',organizing===p.id?'Check':'Grip','arrange'+(organizing===p.id?' on':''),p.id)+'</div>'
}
function boardActions(v){
 return {arrange:()=>{organizing=organizing===v?'':v;refreshBoard()},
  layout:layoutDialog,undoBoard:undoBoard,
  cycleSize:()=>cycleSize(v)}
}
function refreshBoard(){
 const root=office.open?$('#office .g'):null,scroll=root?.scrollTop
 panel()
 if(office.open){officeResults();root.scrollTop=scroll}
}
function boardClass(p,search=false){
 return 'board '+(p.list?'boardList ':'')+(organizing===p.id?'is-editing ':'')+(p.density||'regular')+' '+(p.shape||'round')+(p.noNames?' noNames':'')+(search?' searching':'')
}
function boardHelp(p){
 const inside=isFolder(p),active=organizing===p.id
 if(!active&&!undoMove)return ''
 const text=inside?'拖到标签换组，拖到底部移回上一级':'拖到空格摆放，叠在图标中央建空间，拖到边缘排序'
 return '<div class="boardHelp">'+(active?'<span>'+text+' · 点击图标编辑</span>':'<span>已保存布局</span>')+(undoMove?btn('undoBoard','撤销','Undo2','undoBoard'):'')+'</div>'
}
const graphemes=new Intl.Segmenter('zh',{granularity:'grapheme'})
function badge(i,mini=false){
 const glyph=mini&&i.symbol?[...graphemes.segment(i.symbol)][0].segment:i.symbol
 const fallback=(glyph?'<span class="glyphText" data-len="'+[...graphemes.segment(glyph)].length+'">'+esc(glyph)+'</span>':ico(i.icon||'Link2',mini?15:31))
 return iconBadge(i,mini,fallback)
}
function makeTile(i,p){
 const folder=isFolder(i),inside=isFolder(p),link=i.kind==='link',title=folder?i.name:i.title
 const tag=link?'a':'button'
 const attrs=link?'target="_blank" rel="noreferrer noopener" href="'+esc(safe(i.url))+'"':'type="button" data-act="'+(folder?'office':'read')+'" data-v="'+i.id+'"'
 const size=tileSize(i)
 const detail=folder?spaceCount(i)+' 项 · 打开小窗':i.note||(link?new URL(i.url).hostname:'空白笔记')
 const contents=folder?ordered(i):[]
 const icon=folder&&i.cover!=='icon'?'<span class="miniFolder">'+(contents.length?contents.slice(0,size==='1x1'?4:size==='2x2'?9:6).map(o=>badge(o,true)).join(''):ico(i.icon||'FolderOpen',27))+'</span>':badge(i)
 const type=folder?'spaceTile':inside?'it':'entry'
 const key=folder?'data-folder':inside?'data-oid="'+i.id+'"':'data-item="'+i.id+'"'
 const action=folder?'folderStyle':'edit'
 const editing=organizing===p.id
 const editBtn=btn(action,'编辑',editing?'Pencil':'Ellipsis','iconOnly tileEdit',i.id)
 return '<article class="tile '+type+'" data-tile="'+i.id+'" '+key+' data-size="'+size+'" style="--tile:'+ink(i)+'">'+
 '<'+tag+' draggable="false" '+attrs+' class="launch '+(folder?'folderBtn':inside?'jump':'visit')+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+icon+
 '<span class="tileText"><strong class="nm">'+esc(title)+'</strong><small>'+esc(detail)+'</small></span></'+tag+'>'+
 '<div class="tileTools">'+badgeMark(i)+(folder?'':btn('star',i.star?'取消置顶':'置顶','Star','iconOnly pin'+(i.star?' pinned':''),i.id))+editBtn+'</div>'+
 (editing?btn('cycleSize','切换尺寸','MoveHorizontal','iconOnly sizeBtn',i.id):'')+'</article>'
}
function group(label,items,scope=page()){
 return '<div class="sectionTitle">'+esc(label)+' <small>'+pad(items.filter(i=>!isFolder(i)).length)+'</small></div><div class="'+boardClass(scope,!!q)+'" data-owner="'+scope.id+'">'+items.map(i=>makeTile(i,scope)).join('')+'</div>'
}
function results(){if(pageId==='home')return
 const p=page(),dest=$('#results')
 let out=''
 if(q){
  if(includesText("待办 今日待办 清单 分类 todo",q))out+=btn("tasks","待办","ListChecks","pageResult")
  for(const hit of Todos.search(q))out+=btn('findTodo',hit.title,'ListChecks','pageResult',hit.key)
  for(const s of spaces()){const hits=s.items.filter(i=>matchItem(i,q));if(hits.length||includesText(s.name,q))out+=companyEntry(s,hits.length)}
  for(const x of db.pages){
   if(includesText(x.name,q))out+=btn('page',x.name,'PanelsTopLeft','pageResult',x.id)
   const matches=x.items.filter(i=>matchItem(i,q)&&i.kind!=='almanac')
   if(matches.length)out+=group(x.name,matches,x)
   if(x.items.some(i=>i.kind==='almanac'&&matchItem(i,q)))out+=btn('page','时令历书','CalendarDays','pageResult',x.id)
  }
  dest.innerHTML=out||'<p class="empty">没找到相关内容，换个关键词试试。</p>';return
 }
 const orderedItems=ordered(p)
 const groups=[...new Set(orderedItems.filter(i=>!isFolder(i)).map(groupName))]
 if(!groups.includes(category))category=''
 if(groups.length>1)out+='<div class="filters">'+['',...groups].map(g=>btn('filter',g||'全部','',g===category?'chosen':'',g)).join('')+'</div>'
 if(p.items.some(i=>i.kind==='almanac'))out+='<div class="calBox"></div>'
 const visible=orderedItems.filter(i=>isFolder(i)||!category||groupName(i)===category)
 if(visible.length||organizing===p.id){
  out+=group(category||(p===homePage()?'个人收藏':'收藏与便笺'),visible)
  out+='<div class="boardHint">'+ico('Grip',15)+'<span>拖到空格自由摆放 · 叠放建空间 · 右键编辑</span><span>长按整理 · 叠放建空间</span></div>'
 }
 dest.innerHTML=boardHelp(p)+gridActions(p)+(out||'<div class="empty">'+ico('NotebookTabs',40)+'<h2>从这里开始布置</h2><p>添加常用链接、一段笔记或一本时令历书。</p>'+btn('add','添加内容','Plus','solid')+'</div>')
 if($('.calBox'))calendar();arrangeGrids()
}
function companyEntry(s,count){
 return '<button class="folderBtn searchFolder" data-act="office" data-v="'+s.id+'">'+ico(s.icon||'FolderOpen')+'<strong>'+esc(s.name)+'</strong><small>'+(count?count+' 项匹配':'打开小窗')+'</small></button>'
}
function renderOfficeGrid(items){
 const p=currentSpace(),grid=$('#office .g'),toolbar=$('#office .boardTools')
 toolbar.outerHTML=boardTools(p)
 grid.innerHTML=boardHelp(p)+gridActions(p)+'<div class="'+boardClass(p,!!oq)+'" data-owner="'+p.id+'">'+(items.map(i=>makeTile(i,p)).join('')||(organizing===p.id?'':'<p class="officeEmpty">'+(p.items.length?'没有匹配项，试试更换分组或关键词。':'收好第一个工作链接，或写一条给自己的便笺。')+'</p>'))+'</div>'
 const footer=$('#office .ft')
 footer.querySelector('.returnZone')?.remove()
 footer.insertAdjacentHTML('afterbegin','<div class="returnZone" data-return="'+parentOf(p).id+'">'+ico('ArrowUpRight',18)+'移回「'+esc(parentOf(p).name)+'」</div>')
 $('#office .hd h2').textContent=p.name
 office.setAttribute('aria-label',p.name);arrangeGrids()
}
function layoutDialog(){
 const p=boardOwner()
 show('桌面外观 · '+p.name,
 options('density','图标间距与大小',[['compact','紧凑'],['regular','标准'],['large','宽松']],p.density||'regular')+
 options('shape','图标轮廓',[['round','圆角方形'],['circle','圆形'],['square','微圆角']],p.shape||'round')+
 options('view','显示方式',[['board','图标桌面'],['list','详细列表']],p.list?'list':'board')+
 '<label><input type="checkbox" name="noNames" '+(p.noNames?'checked':'')+'> 隐藏小图标的名称</label>'+
 '<small>每个页面和空间可分别设置。点击「整理」后，可点图标切换尺寸、编辑内容。</small>',x=>{
  Object.assign(p,{density:x.density,shape:x.shape,list:x.view==='list',noNames:!!x.noNames})
  save();closeD();refreshBoard()
 })
}
function tileFields(i){
 const folder=isFolder(i),icons=[...new Set([i.icon||'Link2',...iconList])]
 return '<div class="tileFields">'+iconStudio(i)+'<div class="styleSummary"><div class="sizeOptions">'+[['1x1','图标'],['2x1','横卡'],['2x2','方卡']].map(([value,text])=>'<label><input type="radio" name="size" value="'+value+'" '+(tileSize(i)===value?'checked':'')+'><span>'+text+'<small>'+value.replace('x',' × ')+'</small></span></label>').join('')+'</div></div>'+
 '<div class="manualIcons"><div class="swatches" aria-label="图标颜色">'+palette.map(([name,c],n)=>'<label title="'+name+'"><input type="radio" name="tone" aria-label="'+name+'" value="'+n+'" '+(toneOf(i)===n?'checked':'')+'><span style="--tile:'+c+'"></span></label>').join('')+'</div>'+
 ('<div class="picChoices">'+icons.map(icon=>'<label title="'+icon+'"><input name="icon" type="radio" value="'+icon+'" aria-label="'+icon+'" '+(icon===(i.icon||'Link2')?'checked':'')+'><span>'+ico(icon,19)+'</span></label>').join('')+'</div>'+field('symbol','图标文字或表情（最多 4 字，缩略图显示首字）',i.symbol,'maxlength="20" placeholder="如 研、AI、🌿"'))+'</div></div>'
}
function tileValues(x){return {...iconValues(x),tone:+x.tone,icon:x.icon||'Building2',size:x.size,symbol:[...graphemes.segment((x.symbol||'').trim())].slice(0,4).map(g=>g.segment).join('')}}
function wireEditor(i){
 mod.classList.add('tileEditor')
 setupStudio(i,mod.querySelector('form'))
}
function cycleSize(id){
 const tile=spaceBy(id)||locate(id)[1]
 const sizes=['1x1','2x1','2x2']
 tile.size=sizes[(sizes.indexOf(tileSize(tile))+1)%3]
 save();refreshBoard()
}
office.addEventListener('close',()=>{if(spaceBy(organizing))organizing='';activeSpace='';panel()})

;
// DOM position is only a preview. The persisted order changes once, on drop.
let gesture=null,blockClick=0
const tiles=el=>[...el.querySelectorAll(':scope > .tile')]
const clearTarget=()=>all('.dropBefore,.dropAfter,.dropInto,.mergeTarget,.overCell,.noFit').forEach(n=>n.classList.remove('dropBefore','dropAfter','dropInto','mergeTarget','overCell','noFit'))
const byId=id=>containers().find(p=>p.id===id)
function commitMove(src,key,to){
 const rows=ordered(src),entry=rows.find(i=>i.id===key)
 if(!entry||!to)return
 const before=snapshot()
 if(to.type==='merge'){
  const target=rows.find(i=>i.id===to.id)
  if(!target||isFolder(target)||isFolder(entry)||entry===target)return
  newSpace(src,[target,entry],to.cell)
  return
 }
 if(to.type==='cell'){
  rememberGrid(src)
  setCell(src,key,to.index)
  alignByPosition(src)
 }else if(to.type==='sort'){
  const visible=rows.filter(i=>to.ids.includes(i.id))
  const a=visible.indexOf(entry),b=visible.findIndex(i=>i.id===to.id)
  if(a<0||b<0||a===b)return
  visible.splice(a,1);visible.splice(b,0,entry)
  let k=0
  const updated=rows.map(i=>to.ids.includes(i.id)?visible[k++]:i);saveOrder(src,updated);realign(src,updated)
 }else if(to.type==='move'){
  const dest=byId(to.id)
  if(!canMoveInto(entry,dest)||dest===src)return
  const next=ordered(dest);rememberGrid(src);forgetCell(src,key)
  saveOrder(src,rows.filter(i=>i!==entry))
  saveOrder(dest,[...next,entry])
 }else if(to.type==='group'&&!isFolder(entry)){
  if(to.id==='$pinned'){if(entry.star)return;entry.star=true;saveOrder(src,[entry,...rows.filter(i=>i!==entry)])}
  else if(to.id&&to.id!==groupName(entry))entry.group=to.id
  else return
 }else return
 save();undoMove=before
 refreshBoard();hero()
 toast(to.type==='move'?'已移至「'+byId(to.id).name+'」':to.type==='group'?'已调整分组':'已调整顺序')
}
function undoBoard(){
 if(!undoMove)return
 Object.assign(db,undoMove);undoMove=null
 if(office.open&&!spaceBy(activeSpace))office.close()
 save();refreshBoard();hero();toast('已撤销移动')
}
function openTile(id){if(spaceBy(id))spaceEditor(spaceBy(id));else edit(id)}
function dropPosition(g){
 clearTarget()
 const el=document.elementFromPoint(g.x,g.y)
 if(!el)return null
 const folder=spaceBy(g.key)
 const pageTab=el.closest('#bar [data-act=page],.returnZone')
 if(g.isTab){
  if(!pageTab||pageTab===g.tile)return null
  const order=db.pages.map(p=>p.id),from=order.indexOf(g.key),to=order.indexOf(pageTab.dataset.v)
  pageTab.classList.add(from<to?'dropAfter':'dropBefore')
  return {type:'tab',from,to}
 }
 if(pageTab){
  const id=pageTab.dataset.return||pageTab.dataset.v
  if(id===g.owner.id||(folder&&!canMoveInto(folder,byId(id))))return null
  pageTab.classList.add('dropInto')
  return {type:'move',id}
 }
 const group=el.closest('[data-act=officeFilter],[data-act=filter]')
 if(group&&group.dataset.v&&!folder){
  group.classList.add('dropInto')
  return {type:'group',id:group.dataset.v}
 }
 const board=el.closest('.board')
 if(board!==g.board)return null
 const empty=el.closest('.emptySlot')
 if(empty){
  const index=+empty.dataset.cell
  if(!canPlace(g,index)){empty.classList.add('noFit');return {type:'invalid'}}
  const region=coverCells(index,...cellSpan(g.tile),+board.dataset.cols)
  board.querySelectorAll('.emptySlot').forEach(slot=>{if(region.includes(+slot.dataset.cell))slot.classList.add('overCell')})
  return {type:'cell',index}
 }
 const list=tiles(board),a=list.indexOf(g.tile),target=el.closest('.tile')
 if(!target||target===g.tile)return null
 const b=list.indexOf(target),id=target.dataset.tile,r=target.getBoundingClientRect()
 const central=g.x>r.left+r.width*.2&&g.x<r.right-r.width*.2&&g.y>r.top+r.height*.08&&g.y<r.bottom-r.height*.13
 if(central&&spaceBy(id)&&(!folder||canMoveInto(folder,spaceBy(id)))){
  target.classList.add('dropInto')
  return {type:'move',id}
 }
 if(central&&!spaceBy(id)&&!folder&&!board.classList.contains('boardList')){
  target.classList.add('mergeTarget')
  return {type:'merge',id,cell:target.dataset.cell==null?null:+target.dataset.cell}
 }
 target.classList.add(a<b?'dropAfter':'dropBefore')
 return {type:'sort',id,ids:list.map(t=>t.dataset.tile)}
}
function startMove(g){
 if(g!==gesture||g.started)return
 g.started=true
 const r=g.tile.getBoundingClientRect()
 g.offsetX=g.startX-r.left;g.offsetY=g.startY-r.top
 const ghost=g.ghost=document.createElement('div')
 ghost.className=g.isTab?'board dragGhost tabGhost':g.board.className+' dragGhost'
 ghost.setAttribute('aria-hidden','true')
 ghost.style.width=r.width+'px';ghost.style.height=r.height+'px'
 ghost.append(g.tile.cloneNode(true))
 const host=office.open?office:document.body
 host.append(ghost)
 g.label=document.createElement('div');g.label.className='dragLabel';host.append(g.label)
 g.tile.classList.add('is-dragging')
 host.classList.add('dragActive')
 try{g.tile.setPointerCapture(g.id)}catch{}
 updateMove(g)
 function scroll(){
  if(gesture!==g)return
  const container=office.open?$('#office .g'):window
  const rect=office.open?container.getBoundingClientRect():{top:$('#bar').getBoundingClientRect().bottom,bottom:innerHeight}
  const delta=g.y<=rect.top+28?-10:g.y>=rect.bottom-28?10:0
  const target=document.elementFromPoint(g.x,g.y)
  if(delta&&!target?.closest('.returnZone,.tabs,.filters')){
   const y=container===window?scrollY:container.scrollTop
   container.scrollBy({top:delta,behavior:'instant'})
   if(y!==(container===window?scrollY:container.scrollTop))dropPosition(g)
  }
  g.frame=requestAnimationFrame(scroll)
 }
 g.frame=requestAnimationFrame(scroll)
}
function updateMove(g){
 g.ghost.style.transform='translate3d('+(g.x-g.offsetX)+'px,'+(g.y-g.offsetY)+'px,0) scale(1.035) rotate(-2deg)'
 const info=dropPosition(g)
 const names={tab:'调整页面顺序',cell:'移到空格',sort:'调整顺序',merge:'松开新建空间',move:'移入「'+(byId(info?.id)?.name||'')+'」',group:'更换分组',invalid:'空位不足'}
 g.label.hidden=!info
 if(info){
  g.label.textContent=names[info.type]
  g.label.style.left=Math.max(8,Math.min(innerWidth-g.label.offsetWidth-8,g.x-g.label.offsetWidth/2))+'px'
  g.label.style.top=(g.y<100?g.y+56:g.y-83)+'px'
 }
}
function finishMove(cancel){
 const g=gesture
 if(!g)return
 gesture=null;clearTimeout(g.delay);cancelAnimationFrame(g.frame)
 if(!g.started)return
 const target=cancel?null:dropPosition(g)
 clearTarget()
 blockClick=performance.now()+330
 g.ghost.remove();g.label.remove()
 g.tile.classList.remove('is-dragging')
 document.body.classList.remove('dragActive');office.classList.remove('dragActive')
 if(g.tile.hasPointerCapture(g.id))g.tile.releasePointerCapture(g.id)
 if(target?.type==='tab'){
  const before=snapshot()
  db.pages.splice(target.to,0,db.pages.splice(target.from,1)[0])
  save();undoMove=before;refreshBoard();toast('页面顺序已保存')
 }else if(target?.type==='invalid'){toast('请留出足够的连续空格');if(g.held)refreshBoard()}
 else if(target)commitMove(g.owner,g.key,target)
 else if(g.held)refreshBoard()
}
document.addEventListener('contextmenu',e=>{
 const tile=e.target.closest('.tile')
 if(!tile||mod.open)return
 e.preventDefault()
 if(gesture?.touch||gesture?.started||performance.now()<blockClick)return
 openTile(tile.dataset.tile)
})
document.addEventListener('pointerdown',e=>{
 if(!gesture)blockClick=0
 if(gesture||mod.open||e.button!==0||!e.isPrimary||e.target.closest('.tileTools,.sizeBtn'))return
 const tab=e.target.closest('#bar [data-act=page]')
 const tile=tab||e.target.closest('.tile'),board=tab?$('#bar'):tile?.closest('.board')
 if(!board||board.classList.contains('searching'))return
 const owner=tab?page():byId(board.dataset.owner),touch=e.pointerType!=='mouse'
 const g=gesture={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,tile,board,key:tab?tab.dataset.v:tile.dataset.tile,owner,touch,isTab:!!tab}
 if(touch&&organizing!==owner.id){
  g.delay=setTimeout(()=>{
   if(gesture!==g)return
   g.held=true;organizing=owner.id;board.classList.add('is-editing')
   startMove(g)
  },380)
 }
})
document.addEventListener('touchmove',e=>{if(gesture?.started&&e.cancelable)e.preventDefault()},{passive:false})
document.addEventListener('pointermove',e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 g.x=e.clientX;g.y=e.clientY
 if(!g.started&&Math.hypot(g.x-g.startX,g.y-g.startY)>6){
  if(g.touch&&organizing!==g.owner.id){finishMove(true);return}
  startMove(g)
 }
 if(g.started){e.preventDefault();updateMove(g)}
})
document.addEventListener('pointerup',e=>{
 if(gesture?.id!==e.pointerId)return
 gesture.x=e.clientX;gesture.y=e.clientY;finishMove(false)
})
document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)finishMove(true)})
window.addEventListener('blur',()=>finishMove(true))
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<blockClick){
  blockClick=0;e.preventDefault();e.stopImmediatePropagation();return
 }
 const tile=e.target.closest('.tile')
 if(!tile||mod.open||e.target.closest('.tileTools,.sizeBtn'))return
 if(tile.closest('.is-editing')){
  e.preventDefault();e.stopImmediatePropagation();openTile(tile.dataset.tile)
 }
},true)
document.addEventListener('keydown',e=>{
 if(mod.open||e.isComposing||e.target.matches('input,textarea,select'))return
 if(e.key==='Escape'&&(gesture?.started||organizing)){
  e.preventDefault();e.stopImmediatePropagation()
  if(gesture?.started)finishMove(true)
  else{organizing='';refreshBoard()}
  return
 }
 const tile=e.target.closest('.board:not(.searching) .tile')
 if(tile&&e.altKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault()
  const board=tile.closest('.board'),ids=tiles(board).map(t=>t.dataset.tile),id=tile.dataset.tile
  const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  commitMove(byId(board.dataset.owner),id,{type:'sort',id:ids[ids.indexOf(id)+dir],ids})
  document.querySelector('.board [data-tile="'+id+'"] .launch')?.focus()
 }
},true)

;
// Anchors are saved as row-major cell indices. Pack only unanchored items, preserving deliberate holes.
const gridOf=p=>document.querySelector('.board[data-owner="'+p.id+'"]:not(.dragGhost)')
const cellSpan=el=>el.dataset.size.split('x').map(Number)
function forgetCell(p,id){if(p.cells)delete p.cells[id]}
function setCell(p,id,n){p.cells??={};p.cells[id]=n}
function realign(p,items){
 if(!p.cells)return
 const slots=Object.values(p.cells).sort((a,b)=>a-b)
 p.cells={}
 items.forEach((i,n)=>{if(slots[n]!=null)setCell(p,i.id,slots[n])})
}
function rememberGrid(p,grid=gridOf(p)){
 if(!grid?.classList.contains('placed'))return
 p.cells=Object.fromEntries(tiles(grid).map(t=>[t.dataset.tile,+t.dataset.cell]))
}
function coverCells(n,w,h,cols){
 if(n%cols+w>cols)return []
 return Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>n+j*cols+i)).flat()
}
function renderCells(grid){
 if(!grid?.isConnected||grid.matches('.boardList,.searching,.dragGhost'))return
 const owner=byId(grid.dataset.owner)
 if(!owner||(isFolder(owner)?section:category)||grid.querySelector('.officeEmpty'))return
 const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
 if(cols<2||!grid.clientWidth)return
 const marker=cols+'-'+grid.clientWidth
 if(grid.dataset.layout===marker)return
 grid.dataset.layout=marker
 grid.dataset.cols=cols
 grid.classList.add('placed')
 grid.querySelectorAll('.emptySlot').forEach(e=>e.remove())
 const list=tiles(grid),occupied=new Set(),cells=owner.cells||{}
 function place(el,index,exact){
  const [w,h]=cellSpan(el)
  let n=index
  for(;;n++){
   const region=coverCells(n,w,h,cols)
   if(region.length&&region.every(pos=>!occupied.has(pos))){
    region.forEach(pos=>occupied.add(pos))
    el.style.gridColumn=(n%cols+1)+' / span '+w
    el.style.gridRow=(Math.floor(n/cols)+1)+' / span '+h
    el.dataset.cell=n
    return true
   }
   if(exact)return false
  }
 }
 const free=list.filter(el=>{const index=cells[el.dataset.tile];return !Number.isInteger(index)||index<0||!place(el,index,true)})
 for(const el of free)place(el,cells[el.dataset.tile]??0,false)
 const used=Math.ceil((Math.max(-1,...occupied)+1)/cols)
 const min=isFolder(owner)?2:3
 const rows=Math.max(min,used+(occupied.size===used*cols?1:0))+(owner.extraRows||0)
 let slots=''
 for(let n=0;n<rows*cols;n++){
  if(occupied.has(n))continue
  const row=Math.floor(n/cols)+1,col=n%cols+1
  slots+='<button type="button" tabindex="'+(organizing===owner.id?'0':'-1')+'" class="emptySlot" data-act="slotAdd" data-cell="'+n+'" data-v="'+n+'" aria-label="添加到第 '+row+' 行第 '+col+' 列" style="grid-column:'+col+';grid-row:'+row+'">'+ico('Plus',17)+'</button>'
 }
 grid.insertAdjacentHTML('beforeend',slots)
}
function arrangeGrids(){
 for(const g of all('.board[data-owner]:not(.dragGhost)'))renderCells(g)
}
window.addEventListener('resize',arrangeGrids)
function gridActions(p){
 if(organizing!==p.id||p.list||(isFolder(p)?section||oq:category||q))return ''
 return '<div class="gridActions">'+btn('extendGrid','增加一行','Plus')+btn('tidy','紧凑排列','LayoutGrid')+'</div>'
}
function canPlace(g,index){
 const cols=+g.board.dataset.cols
 const cells=coverCells(index,...cellSpan(g.tile),cols)
 if(!cells.length)return false
 return tiles(g.board).every(el=>el===g.tile||!coverCells(+el.dataset.cell,...cellSpan(el),cols).some(n=>cells.includes(n)))
}
function alignByPosition(p){
 const indexes=p.cells||{}
 saveOrder(p,ordered(p).sort((a,b)=>(indexes[a.id]??Infinity)-(indexes[b.id]??Infinity)))
}

;
// Pages and spaces own shortcuts. A space is referenced by parentId, never copied into another collection.
let activeSpace='',proposedCell=null
const spaces=()=>[db.company,...(db.spaces||[])].filter(Boolean)
const spaceBy=id=>spaces().find(s=>s.id===id)
const currentSpace=()=>spaceBy(activeSpace)||spaces()[0]
const children=p=>spaces().filter(s=>s.parentId===p.id)
const spaceCount=s=>s.items.length+children(s).length
function containers(){return [...db.pages,...spaces()]}
function initSpaces(){
 Todos.prepare(db)
 db.spaces??=[]
 if(db.company&&!db.company.parentId)Object.assign(db.company,{parentId:homePage().id,slot:0})
 activeSpace='';proposedCell=null
}
function snapshot(){return structuredClone({pages:db.pages,company:db.company,spaces:db.spaces})}
function ordered(p){
 const result=p.items.filter(i=>i.kind!=='almanac')
 const folders=children(p).sort((a,b)=>a.slot-b.slot)
 for(const folder of folders)result.splice(Math.min(result.length,folder.slot??result.length),0,folder)
 return result
}
function saveOrder(p,items){
 items.forEach((i,n)=>{if(isFolder(i)){i.slot=n;i.parentId=p.id}})
 p.items=[...p.items.filter(i=>i.kind==='almanac'),...items.filter(i=>!isFolder(i))]
}
function parentOf(folder){return byId(folder.parentId)||homePage()}
function canMoveInto(item,dest){
 if(!dest||isMixed(dest))return false
 if(!isFolder(item))return true
 for(let ancestor=dest;ancestor;ancestor=byId(ancestor.parentId))if(ancestor.id===item.id)return false
 return true
}
function enterSpace(id,query=''){
 const space=spaceBy(id)
 if(!space)return
 activeSpace=id
 openOffice(query,id)
}
function newSpace(parent=boardOwner(),members=[],cell=null){
 const examples=['学习空间','工作空间','生活空间','灵感空间']
 const name=examples.find(n=>!spaces().some(s=>s.name===n))||'新空间'
 const folder={id:uid(),parentId:parent.id,name,items:[],tone:spaces().length%palette.length,icon:'FolderOpen',size:members.length?'1x1':'2x1'}
 spaceEditor(folder,true,members,cell)
}
function spaceEditor(s,creating=false,members=[],cell=null){
 const parent=parentOf(s),rows=ordered(parent),originalIndex=rows.indexOf(s)
 const preview=members.length?'<div class="mergePair">'+members.map(i=>'<div>'+badge(i)+'<span>'+esc(i.title)+'</span></div>').join(ico('Plus'))+'</div>':''
 const targets=containers().filter(p=>canMoveInto(s,p))
 show(creating?'新建空间':'编辑空间',preview+
 field('title','空间名称',s.name,'required maxlength="18" autofocus')+
 tileFields(s)+
 options('cover','封面',[['mini','内容缩略图'],['icon','独立图标']],s.cover||'mini')+
 (creating?'':options('parent','放入位置',targets.map(p=>[p.id,p.name]),parent.id)+
 options('index','排列顺序',rows.map((i,n)=>[n,'第 '+(n+1)+' 项']),originalIndex)+btn('dissolve','解散空间，保留内容','FolderOpen','danger',s.id)),x=>{
  const name=x.title.trim()
  if(!name)return toast('请输入空间名称')
  if(spaces().some(f=>f!==s&&name===f.name))return toast('已有同名空间')
  const before=snapshot(),dest=creating?parent:byId(x.parent)
  if(!canMoveInto(s,dest))return toast('不能移进自身或子空间')
  const appearance=tileValues(x)
  Object.assign(s,appearance,{name,cover:x.cover})
  if(creating){
   if(cell!=null)rememberGrid(parent)
   const first=members.length?rows.indexOf(members[0]):rows.length
   const kept=rows.filter(i=>!members.includes(i))
   const insert=rows.slice(0,first).filter(i=>!members.includes(i)).length
   s.items=[...members]
   db.spaces.push(s)
   kept.splice(insert,0,s)
   saveOrder(parent,kept)
   for(const i of members)forgetCell(parent,i.id)
   if(cell!=null)setCell(parent,s.id,cell)
  }else if(dest!==parent){
   const next=ordered(dest)
   saveOrder(parent,rows.filter(i=>i!==s));saveOrder(dest,[...next,s])
   forgetCell(parent,s.id)
  }else if(+x.index!==originalIndex){
   rows.splice(originalIndex,1);rows.splice(+x.index,0,s);saveOrder(parent,rows);realign(parent,rows)
  }
  closeD();category=q=section=oq=''
  const stored=save();if(creating||dest!==parent)undoMove=before
  if(office.open)$('#os').value=''
  refreshBoard();hero()
  toast(stored?(creating?'已创建':'已更新')+'「'+name+'」':'未能写入本机，改动仅本次有效')
 },creating?'创建空间':'保存')
 wireEditor(s)
 const form=mod.querySelector('form')
 form.addEventListener('input',e=>{if(['icon','symbol','uploadIcon'].includes(e.target.name))form.elements.cover.value='icon'})
 if(creating)mod.querySelector('input[name=title]').select()
}
function dissolveSpace(id){
 const s=spaceBy(id),parent=parentOf(s)
 show('解散「'+s.name+'」','<p>所有链接、便笺和子空间会移回「'+esc(parent.name)+'」。</p>',()=>{
  const before=snapshot(),back=ordered(parent).flatMap(i=>i===s?ordered(s):[i])
  if(s===db.company)db.company=null
  else db.spaces=db.spaces.filter(i=>i!==s)
  forgetCell(parent,id);saveOrder(parent,back)
  if(activeSpace===id&&office.open){if(isFolder(parent))enterSpace(parent.id);else office.close()}
  save();undoMove=before;closeD();refreshBoard();hero();toast('内容已移回上一级')
 },'确认解散')
}
function addMenu(cell=null){
 const p=boardOwner()
 proposedCell=cell==null?null:{owner:p.id,cell}
 show('添加到「'+p.name+'」','<div class="addmenu">'+btn('newSpace','新建空间','FolderPlus')+btn('link','网站链接','Link2')+btn('note','文字笔记','NotebookPen')+(isFolder(p)?'':btn('todo','待办任务','ListChecks'))+(isFolder(p)||p.items.some(i=>i.kind==='almanac')?'':btn('addCal','时令历书','CalendarDays'))+(account&&!isFolder(p)?btn('newPage','添加页面或插件','Package'):'')+'</div>')
}
function consumeCell(p){
 const cell=proposedCell?.owner===p.id?proposedCell.cell:null
 proposedCell=null;return cell
}
function spaceActions(v){
 return {
  newSpace:()=>{const p=boardOwner();newSpace(p,[],consumeCell(p))},
  folderStyle:()=>spaceEditor(spaceBy(v)),
  dissolve:()=>dissolveSpace(v),
  backSpace:()=>enterSpace(v),
  slotAdd:()=>addMenu(+v),
  extendGrid:()=>{const p=boardOwner();p.extraRows=(p.extraRows||0)+1;save();refreshBoard();const grid=gridOf(p);grid?.querySelector('.emptySlot:last-child')?.scrollIntoView({block:'nearest'})},
  tidy:()=>{const p=boardOwner(),before=snapshot();delete p.cells;p.extraRows=0;save();undoMove=before;refreshBoard()},
  findSpace:()=>{const term=$('#fast').value.trim();closeD();enterSpace(v,includesText(spaceBy(v).name,term)?'':term)}
 }
}

;
// The personal build embeds only rasterized public icons. URLs with paths and queries never enter the icon lookup.
const includedSites=account?.sites||{}
const siteResults=new Map(),sitePending=new Map()
const sourceOf=i=>i.iconMode||(i.kind==='link'&&!i.symbol?'site':'preset')
function lookupSite(value){
 const url=safe(value)
 if(!url)return null
 const u=new URL(url),host=u.hostname.toLowerCase().replace(/\.$/,'')
 if(!host.includes('.')||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(host)||/\.(local|internal|localhost|lan|home|test|invalid|onion|arpa)$/.test(host)||u.port)return null
 return host
}
function includedIcon(host){
 if(!host)return null
 if(Object.hasOwn(includedSites,host))return includedSites[host]
 return null
}
function availableIcon(host){
 return host&&(siteResults.get(host)?.icon||includedIcon(host))
}
const percent=v=>v==null||v===''||!Number.isFinite(+v)?50:Math.min(100,Math.max(0,+v))
function iconImage(src,fit='contain',scale=1,small=false,x=50,y=50){
 const anchor=percent(x)+'% '+percent(y)+'%'
 return '<img alt="" draggable="false" class="tilePicture'+(small?' insetIcon':'')+'" referrerpolicy="no-referrer" src="'+esc(src)+'" style="object-fit:'+ (fit==='cover'?'cover':'contain')+';object-position:'+anchor+';transform-origin:'+anchor+';transform:scale('+Math.max(1,Math.min(2.5,+scale||1))+')">'
}
function iconBadge(i,mini,fallback){
 const mode=sourceOf(i),host=mode==='site'?lookupSite(i.url):null
 const art=availableIcon(host)
 let html=fallback,style='',attr=''
 if(mode==='upload'&&i.iconData?.startsWith('data:image/')){
  html=iconImage(i.iconData,i.pictureFit,i.pictureZoom,false,i.pictureX,i.pictureY);style=' photoBadge'
 }else if(host){
  if(art){html=siteImage(art,fallback);style=' siteBadge'}
  else attr=' data-need-icon="'+esc(host)+'"'
 }
 return '<span class="'+(mini?'miniIcon':'appIcon')+style+'"'+attr+' style="--tile:'+ink(i)+'">'+html+'</span>'
}
function compactIcon(i){
 return '<span class="compactIcon">'+badge(i,true)+'</span>'
}
function badgeMark(i){
 if(sourceOf(i)!=='site'||i.kind!=='link')return ''
 const host=lookupSite(i.url)
 if(!host||!containers().some(p=>p.items.some(o=>o!==i&&o.id!==i.id&&sourceOf(o)==='site'&&lookupSite(o.url)===host)))return ''
 return '<span class="kindBadge" style="--tile:'+ink(i)+'">'+ico(i.icon||'Link2',13)+'</span>'
}
function imageProbe(src){
 return new Promise(resolve=>{
  const img=new Image()
  img.fetchPriority='low'
  img.referrerPolicy='no-referrer'
  const finish=ok=>{clearTimeout(limit);img.onload=img.onerror=null;resolve(ok)}
  const limit=setTimeout(()=>{finish(false);img.removeAttribute('src')},3200)
  img.onload=()=>finish(img.naturalWidth>=12&&img.naturalHeight>=12)
  img.onerror=()=>finish(false)
  img.src=src
 })
}
// Prioritize the cover. Limit concurrent cross-site probes even for large folders.
const iconQueue=[]
let iconSlots=3
async function probeWhenReady(){
 if(document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}))
 if('requestIdleCallback' in window)await new Promise(resolve=>requestIdleCallback(resolve,{timeout:800}))
 if(iconSlots>0)iconSlots--
 else await new Promise(resolve=>iconQueue.push(resolve))
}
async function getSiteIcon(host,force=false){
 if(!host)return null
 const cached=availableIcon(host)
 if(!force&&cached)return cached
 if(!navigator.onLine)return cached
 if(sitePending.has(host))return sitePending.get(host)
 if(!force&&siteResults.get(host)?.retry>Date.now())return null
 const pending=(async()=>{
  if(!force)await probeWhenReady()
  try{
   for(const path of ['/favicon.ico','/favicon.svg','/favicon.png','/apple-touch-icon.png']){
    const src='https://'+host+path+(force?'?v='+Date.now():'')
    if(await imageProbe(src)){
     const icon={src,padded:true}
     siteResults.set(host,{icon})
     return icon
    }
   }
   if(!cached)siteResults.set(host,{retry:Date.now()+120000})
   return null
  }finally{
   if(!force){
    if(iconQueue.length)iconQueue.shift()()
    else iconSlots++
   }
  }
 })()
 sitePending.set(host,pending)
 try{return await pending}finally{sitePending.delete(host)}
}
function siteImage(icon,fallback){
 const image=iconImage(icon.src,'contain',1,icon.padded)
 return icon.src.startsWith('https:')?image+'<template>'+fallback+'</template>':image
}
// The actual image can still fail after a successful probe, e.g. a connection drops.
document.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches?.('.siteBadge > img.tilePicture'))return
 const node=img.parentElement,template=node.querySelector('template')
 if(!template)return
 const host=lookupSite(img.src)
 if(siteResults.get(host)?.icon?.src===img.src)siteResults.set(host,{retry:Date.now()+120000})
 node.classList.remove('siteBadge')
 node.replaceChildren(template.content.cloneNode(true))
 if(host)node.dataset.needIcon=host
 const status=node.closest('.iconStudio')?.querySelector('.siteState')
 if(status){status.textContent='加载失败，使用备用图案';status.dataset.state='fallback'}
},true)
function hydrateIcon(node){
 const host=node.dataset.needIcon
 if(!host||!node.isConnected||lookupSite('https://'+host)!==host||node.closest('.iconStudio'))return
 getSiteIcon(host).then(icon=>{
  if(!icon||!node.isConnected||node.dataset.needIcon!==host)return
  node.classList.add('siteBadge');node.innerHTML=siteImage(icon,node.innerHTML)
  delete node.dataset.needIcon
 })
}
const iconObserver=new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1)continue
  if(node.dataset.needIcon)hydrateIcon(node)
  node.querySelectorAll('[data-need-icon]').forEach(hydrateIcon)
 }
})
iconObserver.observe(document.body,{childList:true,subtree:true})
window.addEventListener('online',()=>{siteResults.forEach((v,h)=>{if(!v.icon)siteResults.delete(h)});all('[data-need-icon]').forEach(hydrateIcon)})
const uploadLimit=8*1024*1024
async function reduceUpload(file){
 if(!file||!file.size||file.size>uploadLimit)throw Error('请选一张不超过 8 MB 的图片')
 if(!/^image\/(png|jpeg|webp|gif|x-icon|vnd.microsoft.icon)$/i.test(file.type))throw Error('请选择 PNG、JPG、WebP、GIF 或 ICO 图片')
 let bitmap
 try{bitmap=await createImageBitmap(file)}catch{throw Error('图片解码失败，请换一张图片')}
 try{
  if(bitmap.width*bitmap.height>32000000)throw Error('像素过高，建议先缩小图片')
  const ratio=Math.min(1,320/Math.max(bitmap.width,bitmap.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  let data=canvas.toDataURL('image/webp',.90)
  if(data.length>64000)data=canvas.toDataURL('image/webp',.73)
  if(data.length>100000)throw Error('图片复杂度较高，请换一张更小的图')
  return data
 }finally{bitmap.close()}
}
function iconStudio(i){
 const site=i.kind==='link'
 const modes=[...(site?[['site','网站图标']]:[]),['upload','本地图片'],['preset','手选图案']]
 return '<section class="iconStudio" aria-label="图标设置"><div class="iconStudio-box" id="styleDemo"></div><div class="iconStudio-main">'+
 '<div class="iconStudio-tabs" role="group" aria-label="图标来源">'+modes.map(([v,t])=>'<button type="button" class="iconStudio-tab" data-source="'+v+'">'+t+'</button>').join('')+'</div>'+
 '<input type="hidden" name="iconMode"><input type="hidden" name="pictureFit"><input type="hidden" name="pictureX"><input type="hidden" name="pictureY"><input type="hidden" name="iconData">'+
 (site?'<div class="iconStudio-pane" data-pane="site"><div class="iconStudio-row"><span role="status" class="siteState"></span><button type="button" class="refreshSite" aria-label="重新获取网站图标">'+ico('RotateCcw',14)+'刷新</button></div><small>只向网站根目录请求常用图标，不提交收藏路径或参数。</small></div>':'')+
 '<div class="iconStudio-pane" data-pane="upload"><div class="iconStudio-row"><button class="pickImage" type="button">'+ico('ImagePlus',16)+'选择图片</button><input type="file" name="uploadIcon" hidden accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico"><div class="iconStudio-seg"><button type="button" data-fit="contain">适应</button><button type="button" data-fit="cover">铺满</button></div></div>'+
 '<label class="iconStudio-zoom">缩放<input name="pictureZoom" type="range" min="1" max="2.5" step=".05"><output></output></label><div class="iconStudio-row"><small class="uploadState" role="status"></small><button class="clearPicture" type="button">移除</button></div></div>'+
 '<div class="iconStudio-pane" data-pane="preset"><small>选图案与配色，也可以输入文字或表情。</small></div></div></section>'
}
function iconValues(x){
 return {iconMode:x.iconMode,iconData:x.iconData||'',pictureFit:x.pictureFit||'contain',pictureZoom:+x.pictureZoom||1,pictureX:percent(x.pictureX),pictureY:percent(x.pictureY)}
}
function iconReady(form){
 if(!form.querySelector('.iconStudio'))return true
 const input=form.elements
 if(input.iconMode.value!=='upload')return true
 if(form.dataset.loading==='yes'){toast('正在处理图片');return false}
 if(!input.iconData.value){toast('请先选择一张本地图片');return false}
 return true
}
function setupStudio(i,form){
 const ui=s=>form.querySelector(s),el=form.elements,preview=ui('#styleDemo')
 let revision=0,timer,fileRev=0
 el.iconData.value=i.iconData||'';el.pictureFit.value=i.pictureFit||'contain'
 el.pictureZoom.value=i.pictureZoom||1
 el.pictureX.value=percent(i.pictureX);el.pictureY.value=percent(i.pictureY)
 function center(){el.pictureX.value=el.pictureY.value=50}
 let drag=null
 preview.onpointerdown=e=>{
  const img=preview.querySelector('.photoBadge img')
  if(!img?.naturalWidth||e.button!==0||!e.isPrimary)return
  e.preventDefault()
  const {width:w,height:h}=img.parentElement.getBoundingClientRect()
  const scale=(el.pictureFit.value==='cover'?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight)*el.pictureZoom.value
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:w-img.naturalWidth*scale,dy:h-img.naturalHeight*scale,left:+el.pictureX.value,top:+el.pictureY.value,img}
  preview.setPointerCapture(e.pointerId)
 }
 preview.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(Math.abs(drag.dx)>1)el.pictureX.value=percent(drag.left+100*(e.clientX-drag.x)/drag.dx)
  if(Math.abs(drag.dy)>1)el.pictureY.value=percent(drag.top+100*(e.clientY-drag.y)/drag.dy)
  drag.img.style.objectPosition=drag.img.style.transformOrigin=el.pictureX.value+'% '+el.pictureY.value+'%'
 }
 preview.onlostpointercapture=()=>{drag=null}
 preview.ondblclick=()=>{if(preview.querySelector('.photoBadge')){center();draw()}}
 function sample(){
  return {...i,...tileValues(Object.fromEntries(new FormData(form))),url:el.url?.value}
 }
 function draw(){
  const source=el.iconMode.value
  form.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===source)))
  form.querySelectorAll('[data-pane]').forEach(b=>b.hidden=b.dataset.pane!==source)
  form.querySelectorAll('[data-fit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fit===el.pictureFit.value)))
  ui('.manualIcons').hidden=source!=='preset'
  ui('.iconStudio-zoom output').textContent=Math.round(el.pictureZoom.value*100)+'%'
  ui('.clearPicture').hidden=!el.iconData.value
  preview.innerHTML=badge(sample())
  preview.title=source==='upload'&&el.iconData.value?'拖动调整位置，双击居中':''
 }
 function resolveSite(force=false,wait=0){
  clearTimeout(timer)
  const seq=++revision
  if(el.iconMode.value!=='site')return
  const host=lookupSite(el.url.value),status=ui('.siteState')
  function tell(text,kind){status.textContent=text;status.dataset.state=kind}
  if(!host){tell(el.url.value?'无法自动获取，使用备用图案':'填写网址后自动获取','fallback');return}
  if(!force&&availableIcon(host)){tell(includedIcon(host)?'已内置网站图标':'已获取网站图标','ok');return}
  if(!navigator.onLine){tell(availableIcon(host)?'离线，保留现有图标':'离线，使用备用图案','fallback');return}
  tell('正在获取网站图标…','pending')
  timer=setTimeout(async()=>{
   if(!form.isConnected||!mod.open||seq!==revision)return
   const icon=await getSiteIcon(host,force)
   if(!form.isConnected||!mod.open||seq!==revision)return
   tell(icon?'已获取网站图标':availableIcon(host)?'刷新失败，保留现有图标':'未找到，使用备用图案',icon?'ok':'fallback')
   draw()
  },wait)
 }
 function switchMode(source,explicit=false){
  el.iconMode.value=source
  if(explicit&&el.cover&&source==='upload')el.cover.value='icon'
  draw();resolveSite()
 }
 function uploadText(s){ui('.uploadState').textContent=s}
 async function upload(file){
  if(!file)return
  const seq=++fileRev
  switchMode('upload',true)
  form.dataset.loading='yes';uploadText('正在处理图片…')
  try{
   const data=await reduceUpload(file)
   if(seq!==fileRev||!form.isConnected)return
   el.iconData.value=data;el.pictureZoom.value='1';center()
   uploadText((account?'可拖动预览 · 随账号同步':'可拖动预览 · 仅存本机'))
  }catch(e){if(seq===fileRev)uploadText(e.message+(el.iconData.value?'，已保留原图':''))}
  finally{if(seq===fileRev){form.dataset.loading='no';el.uploadIcon.value='';draw()}}
 }
 form.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>switchMode(b.dataset.source,true))
 form.querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{el.pictureFit.value=b.dataset.fit;draw()})
 if(el.url){
  el.url.addEventListener('input',()=>{draw();resolveSite(false,600)})
  ui('.refreshSite').onclick=()=>resolveSite(true)
 }
 ui('.pickImage').onclick=()=>el.uploadIcon.click()
 el.uploadIcon.onchange=()=>upload(el.uploadIcon.files[0])
 ui('.clearPicture').onclick=()=>{
  ++fileRev;form.dataset.loading='no';el.iconData.value='';el.pictureZoom.value='1'
  uploadText('选择或拖入图片 · 最高 8 MB')
  switchMode(el.url?'site':'preset')
 }
 const box=ui('.iconStudio')
 box.ondragover=e=>{e.preventDefault();box.classList.add('dragOver')}
 box.ondragleave=()=>box.classList.remove('dragOver')
 box.ondrop=e=>{e.preventDefault();e.stopPropagation();box.classList.remove('dragOver');upload(e.dataTransfer.files[0])}
 form.addEventListener('paste',e=>{const file=e.clipboardData.files[0];if(file){e.preventDefault();upload(file)}})
 form.addEventListener('input',e=>{
  if(e.target.name==='icon')el.symbol.value=''
  if(['icon','tone','symbol','pictureZoom'].includes(e.target.name))draw()
 })
 uploadText(el.iconData.value?(account?'可拖动预览 · 随账号同步':'可拖动预览 · 仅存本机'):'选择、拖入或粘贴图片 · 最高 8 MB')
 switchMode(sourceOf(i))
}

;
// Clock entries and desktop edits use separate queues, including during conflict resolution.
const journalKey = account ? 'zhixu10/user/' + account.uid + '/journal/' : ''
const journalPending = () => !!account && Object.keys(localStorage).some((k) => k.startsWith(journalKey))
let journalBusy = false,
  journalError = false
function journalTools() {
  const status = account
    ? journalError
      ? '同步失败，稍后重试'
      : journalPending()
        ? '等待同步'
        : '已随账号同步'
    : '仅存本机'
  return (
    '<div class="line journal"><small id="journal-state">' +
    status +
    '</small><button type="button" data-zx="export">导出记录</button>' +
    (account ? '<button type="button" data-zx="importRecords">导入记录</button>' : '') +
    '</div>'
  )
}
function applyRecord(op) {
  db.records = db.records.filter((i) => i.id !== op.id)
  if (!op.deleted) db.records.unshift(op)
}
function recordChange(op) {
  if (account) {
    try {
      localStorage.setItem(journalKey + op.id, JSON.stringify(op))
    } catch {
      toast('本机存储不足，请导出记录后重试')
      return
    }
  }
  applyRecord(op)
  if (account) void syncJournal()
  else save()
}
function journalQueue() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(journalKey))
    .map((k) => [k, localStorage.getItem(k)])
}
async function syncJournal() {
  if (!account || journalBusy) return
  journalBusy = true
  const ops = journalQueue()
  try {
    const r = await syncHome.request(
      'records',
      ops.length ? { method: 'POST', body: JSON.stringify(ops.map(([, v]) => JSON.parse(v))) } : {},
    )
    if (!r.ok) throw Error()
    const result = await r.json()
    for (const [k, v] of ops) if (localStorage.getItem(k) === v) localStorage.removeItem(k)
    const before = db.records.map((i) => i.id).join(',')
    db.records = result
    for (const [, v] of journalQueue()) applyRecord(JSON.parse(v))
    journalError = false
    if (mod.open && mod.querySelector('#recordLive') && before !== db.records.map((i) => i.id).join(','))
      records()
  } catch {
    journalError = true
  } finally {
    journalBusy = false
    const el = mod.querySelector('#journal-state')
    if (el)
      el.textContent = journalError
        ? '暂未同步，稍后重试'
        : journalPending()
          ? '等待同步'
          : '已随账号同步'
    if (!journalError && journalPending()) setTimeout(syncJournal, 50)
  }
}
function exportJournal() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ records: db.records })], { type: 'application/json' }),
  )
  a.download = '知序-时辰簿-' + Date.now() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function importRecords(items) {
  if (!Array.isArray(items) || !items.length || items.length > 2000) throw Error()
  const r = await syncHome.request('records', {
    method: 'POST',
    body: JSON.stringify(items.map((i) => ({ ...i, deleted: false }))),
  })
  if (!r.ok) throw Error()
  await syncJournal()
}
function pickRecords() {
  const file = document.createElement('input')
  file.type = 'file'
  file.accept = '.json'
  file.onchange = async () => {
    try {
      const { records: items } = JSON.parse(await file.files[0].text())
      if (!Array.isArray(items)) throw Error()
      if (
        !confirm(
          '将 ' + items.length + ' 条记录加入 ' + account.name + ' 的时辰簿？已存在的记录会跳过。',
        )
      )
        return
      await importRecords(items)
      toast('已合并时辰记录')
    } catch {
      toast('请检查时辰簿副本格式及网络连接')
    }
  }
  file.click()
}

;
const guestCopy = () => load('data', null)
const guestSkip = 'zhixu10/skip/' + account?.uid
function settingsLinks() {
  return (
    '<div class="zx-links">' +
    (guestCopy() ? '<button type="button" data-zx="carry">带入游客布置</button>' : '') +
    (account.admin ? '<button type="button" data-zx="admin">注册管理</button>' : '') +
    '<button type="button" data-zx="records">时辰簿</button></div>'
  )
}
function startMember() {
  for (const [, v] of journalQueue()) applyRecord(JSON.parse(v))
  if (journalPending()) void syncJournal()
  addEventListener('online', syncJournal)
  setInterval(() => {
    if (!document.hidden || journalPending()) void syncJournal()
  }, 5000)
  if (guestCopy() && sessionStorage.getItem(guestSkip) !== guestDraftId()) offerGuest()
}
function appendPages(guest) {
  const mix=structuredClone(db.mix)
  const target=uid()
  if(guest.mix.items.length){
    const keys=new Map([['desk',target],...guest.mix.items.map(i=>[i.id,uid()])])
    const ref=id=>keys.get(id)||id
    mix.items.push({id:target,parent:'desk',name:'游客收藏',group:mix.prefs.desk.groups[0],kind:'folder',size:'bar',icon:'Folder',color:0})
    for(const item of guest.mix.items)mix.items.push({...item,id:ref(item.id),parent:ref(item.parent)})
    for(const [id,cfg] of Object.entries(guest.mix.prefs)){
      if(id==='home')continue
      for(const layout of [cfg,cfg.desktop,cfg.phone].filter(Boolean)){
        if(layout.order)layout.order=layout.order.map(ref)
        if(layout.priority)layout.priority=ref(layout.priority)
        for(const field of ['groupByTile','slots','sizes','xy','boundsByTile']){
          if(layout[field])layout[field]=Object.fromEntries(Object.entries(layout[field]).map(([k,v])=>[ref(k),v]))
        }
      }
      mix.prefs[ref(id)]=cfg
    }
    mix.pins.push(...guest.mix.pins.map(ref))
  }
  const pages = guest.pages.filter(p=>p.id!=='home'),
    spaces = [guest.company, ...guest.spaces].filter(Boolean)
  const all = [...pages]
  for(const p of all)all.push(...spaces.filter(s=>s.parentId===p.id))
  const ids = new Map(all.flatMap((p) => [p, ...p.items]).map((i) => [i.id, uid()]))
  for (const p of all) {
    p.id = ids.get(p.id)
    if (p.parentId) p.parentId = ids.get(p.parentId)
    if (p.cells)
      p.cells = Object.fromEntries(
        Object.entries(p.cells)
          .filter(([id]) => ids.has(id))
          .map(([id, n]) => [ids.get(id), n]),
      )
    for (const item of p.items) item.id = ids.get(item.id)
    let n = 1,
      base = p.name
    while (containers().some((c) => c.name === p.name)) p.name = base.slice(0, 13) + ' · ' + n++
  }
  const todo = structuredClone(db.todo)
  Todos.merge(todo, guest.todo)
  return { ...db, mix, todo, pages: [...db.pages, ...pages], spaces: [...db.spaces, ...all.slice(pages.length)] }
}
function offerGuest() {
  const guest = guestCopy()
  if (!guest) return
  const { records: entries = [], ...desk } = normalizeHome(guest)
  Todos.prepare(desk)
  const folders = [desk.company, ...desk.spaces].filter(Boolean)
  const count = [...desk.pages, ...folders].reduce(
    (n, p) => n + p.items.filter((i) => i.kind !== 'almanac').length,
    desk.todo.todos.length + desk.mix.items.length,
  )
  const initial =
    account.rev === 1 &&
    !account.admin &&
    !db.mix.items.length && !db.todo.todos.length && !db.pages.some((p) => p.items.some((i) => i.kind !== 'almanac'))
  sessionStorage.setItem(guestSkip, guestDraftId())
  show(
    '带入游客布置？',
    '<p>本机有 ' +
      desk.pages.length +
      ' 个页面、' +
      folders.length +
      ' 个空间和 ' +
      count +
      ' 项收藏、便笺或待办。</p>' +
      '<p>接收账号　<strong>' +
      esc(account.name) +
      '</strong></p>' +
      options(
        'how',
        '处理方式',
        initial
          ? [
              ['use', '采用游客首页和主题'],
              ['append', '追加收藏和页面'],
              ['keep', '保留账号首页'],
            ]
          : [
              ['keep', '保留账号首页'],
              ['append', '追加收藏和页面'],
            ],
      ) +
      (entries.length
        ? '<label><input type="checkbox" name="records"> 同时带入 ' +
          entries.length +
          ' 条私人时辰记录</label>'
        : '') +
      '<small>未选中的内容仍留在当前浏览器。已带入的本机副本会清除。</small>',
    async (x) => {
      if (!syncHome.ready()) {
        toast('请等当前同步完成后再试')
        return
      }
      if (x.how === 'keep' && !x.records) {
        closeD()
        return
      }
      const form = mod.querySelector('form'),
        submit = form.querySelector('[type=submit]')
      submit.disabled = true
      try {
        if (JSON.stringify(guestCopy()) !== JSON.stringify(guest)) throw Error()
        const next = x.how === 'append' ? appendPages(structuredClone(desk)) : desk
        if (x.how !== 'keep') {
          const { records: ignored, ...data } = next
          const r = await syncHome.request('home', {
            method: 'PUT',
            body: JSON.stringify({ base: syncHome.version(), change: guestDraftId(), data }),
          })
          if (!r.ok) throw Error()
          const left = entries.length ? { ...account.blank, records: entries } : null
          if (left) localStorage.setItem(key + 'data', JSON.stringify(left))
          else localStorage.removeItem(key + 'data')
        }
        if (x.records) {
          await importRecords(entries)
          if (x.how === 'keep')
            localStorage.setItem(key + 'data', JSON.stringify({ ...desk, records: [] }))
          else localStorage.removeItem(key + 'data')
        }
        location.reload()
      } catch {
        toast('未完成全部导入，请刷新后检查。未带入的内容仍在本机。')
        submit.disabled = false
      }
    },
    '确认',
  )
}
function guestDraftId() {
  let id = localStorage.getItem(key + 'id')
  if (!id) {
    id = uid()
    localStorage.setItem(key + 'id', id)
  }
  return id
}
async function registration(set) {
  try {
    const r = await syncHome.request(
      'registration',
      set ? { method: 'POST', body: JSON.stringify(set) } : {},
    )
    if (!r.ok) throw Error()
    const { mode, invite } = await r.json()
    show(
      '注册管理',
      options(
        'mode',
        '谁可以创建账号',
        [
          ['invite', '仅限邀请'],
          ['closed', '关闭注册'],
          ['public', '公开注册'],
        ],
        mode,
      ) +
        (mode === 'invite'
          ? '<div class="sync-alert"><p>一次性邀请码</p><strong class="zx-code">' +
            (invite || '已用完') +
            '</strong><button type="button" data-zx="rotate">生成新码</button></div>'
          : '') +
        '<small>更换邀请码会作废旧码。关闭注册后，游客仍能布置首页，已有账号可正常登录。设置对全站生效。</small>',
      (x) => registration({ mode: x.mode }),
      '保存设置',
    )
    if (set) toast('已更新注册设置')
  } catch {
    toast('注册设置未能加载，请检查权限和连接')
  }
}
document.addEventListener('click', (e) => {
  const cmd = e.target.closest('[data-zx]')?.dataset.zx
  if (!cmd) return
  if (cmd === 'export') return exportJournal()
  if (!account) return
  const actions = {
    carry: offerGuest,
    admin: () => registration(),
    rotate: () => registration({ mode: 'invite', rotate: true }),
    records,
    importRecords: pickRecords,
  }
  actions[cmd]?.()
})

;
// Presets retain their original flow. Only elements with saved placements are transformed.
const homeWidgets = [
  [
    ['caption', '风景标题', '.t0-kicker'],
    ['weather', '天气', '.t0-weather'],
    ['season', '节气与干支', '.t0-almanac'],
    ['clock', '时钟', '.t0-time'],
    ['date', '日期', '.t0-dates'],
    ['poem', '诗句', '.t0-poem'],
    ['scene', '换景按钮', '.t0-btn'],
  ],
  [
    ['caption', '题签', '.t1 .mark'],
    ['clock', '时钟', '.t1 .clock'],
    ['date', '日期与天气', '.t1 .meta'],
    ['poem', '诗句', '.t1 .verse'],
    ['season', '历法', '.t1 .cal'],
    ['seal', '节气印章', '.t1 .head'],
  ],
  [
    ['season', '节气', '.t2-tm h1'],
    ['hou', '物候', '.t2-hou'],
    ['hour', '北京时间与时辰', '.clockZone .t2-mt'],
    ['clock', '时钟', '.clockZone .t2-t'],
    ['place', '地点', '.placeButton'],
    ['date', '日期与农历', '.almanac'],
    ['pillars', '四柱', '.pillars'],
  ],
  [
    ['caption', '标题', '.t3 header b'],
    ['date', '日期与天气', '.t3 header p'],
    ['clock', '时钟', '.t3 h1'],
    ['subtitle', '副标题', '.t3 footer'],
    ['search', '搜索框', '.t3 label'],
    ['links', '快捷入口', '.t3 nav'],
  ],
  [
    ['clock', '时钟', '.paperClock'],
    ['date', '日期与农历', '.paperDate'],
    ['search', '搜索框', '.paperSearch'],
  ],
]
const addOns = [
  ['mixBar','快捷访问条','<div class="ribbon"></div>'],
  [
    'search',
    '搜索框',
    '<label class="paperSearch"><input data-search type="search"><span>↵</span></label>',
  ],
  [
    'links',
    '快捷入口',
    '<nav class="newLinks">' +
      [0, 1, 2, 3].map((n) => '<button data-link="' + n + '"></button>').join('') +
      '</nav>',
  ],
  ['weather', '天气', '<button data-act="settings">{{weather}}</button>'],
  ['season', '节气与物候', '<button data-act="almanac">{{term}} · {{hou}}</button>'],
  ['place', '地点', '<button data-act="location">{{city}}</button>'],
  ['hour', '真太阳时辰', '<button data-act="location">当地时辰 · {{hour}}</button>'],
  ['pillars', '四柱', '<button class="addedPillars" data-act="records">{{pillars}}</button>'],
]
function extraWidgets(t) {
  return addOns
    .filter(([id]) => !homeWidgets[t].some(([key]) => key === id))
    .map(([id, , html]) => '<div class="additional" data-add="' + id + '">' + html + '</div>')
    .join('')
}
const HomeCanvas = (() => {
  const observer = new ResizeObserver(() => {
    if (!drag && !direct?.active) resize()
  })
  const media = matchMedia('(max-width:740px), (pointer:coarse) and (max-height:500px)')
  const device = () => (media.matches ? 'phone' : 'desktop')
  const deviceLabel = () => (media.matches ? '手机' : '电脑')
  const layoutKey = () => db.theme + '-' + device()
  const prefs = () => db.heroPrefs?.[layoutKey()] || db
  function setPrefs(values) {
    db.heroPrefs = { ...db.heroPrefs, [layoutKey()]: values }
  }
  const bound = (v, min, max) => Math.min(max, Math.max(min, v))
  const pct = (x) => Math.round(x * 100) + '%'
  let entries = [],
    layout,
    stage,
    editor = null,
    selected,
    drag,
    undo = [],
    frame,
    scope
  // Some serif fonts use proportional digits despite tabular-nums. Reserve the widest
  // valid time so a minute rollover cannot move a saved edge or a resize grip.
  const metric = document.createElement('canvas').getContext('2d')
  function clockWidth(){
    for(const el of document.querySelectorAll('#view .val-time, #view .val-ss')){
      const style=getComputedStyle(el)
      metric.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      const width=c=>metric.measureText(c).width
      const digit=Math.max(...Array.from('0123456789',width))
      const main=el.dataset.val==='time'
      const spacing=parseFloat(style.letterSpacing)||0
      const n=main ? digit*4+width(':')+spacing*5 : digit*2+spacing*2
      el.style.minWidth=Math.ceil(n)+'px'
    }
  }
  function measure() {
    clockWidth()
    const view = $('#view').getBoundingClientRect()
    stage = {
      x: 14,
      y: $('#mast').offsetHeight + 3,
      w: view.width - 28,
      h: view.height - $('#mast').offsetHeight - 77,
    }
    for (const { el } of entries) {
      el.style.removeProperty('translate')
      el.style.removeProperty('scale')
    }
    for (const item of entries) {
      const box = item.el.getBoundingClientRect()
      item.base = { x: box.x - view.x, y: box.y - view.y, w: box.width, h: box.height }
    }
    draw()
  }
  function limit(i) {
    return Math.min(2.5, stage.w / i.base.w, stage.h / i.base.h)
  }
  function position(i) {
    const b = i.base,
      opt = layout[i.id] || {},
      placed = opt.x != null
    const s = placed ? Math.min(opt.s, limit(i)) : 1
    const w = b.w * s,
      h = b.h * s
    const x = placed ? stage.x + (stage.w - w) * opt.x : b.x
    const y = placed ? stage.y + (stage.h - h) * opt.y : b.y
    return { x, y, w, h, s }
  }
  function draw() {
    for (const i of entries) {
      const opt = layout[i.id] || {},
        hidden = opt.off ?? i.additional
      i.el.classList.toggle('widgetOff', hidden)
      const { x, y, w, h, s } = position(i)
      if (opt.x != null) {
        i.el.style.translate = x - i.base.x + 'px ' + (y - i.base.y) + 'px'
        i.el.style.scale = s
      } else {
        i.el.style.removeProperty('translate')
        i.el.style.removeProperty('scale')
      }
      if (!editor) continue
      const box = i.box
      box.hidden = hidden || !w || !h
      box.classList.toggle('is-active', selected === i)
      Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
      const row = editor.querySelector('[data-pick="' + i.id + '"]')
      row.setAttribute('aria-pressed', String(!hidden))
      row.querySelector('span').textContent = hidden ? '＋' : '✓'
    }
    if (!editor) return
    const current = selected && !selected.box.hidden
    editor.querySelector('.sizeRead').textContent = current
      ? selected.title + ' · ' + pct(position(selected).s)
      : '选择组件'
    for (const el of editor.querySelectorAll('[data-needs]')) el.disabled = !current
    editor.querySelector('[data-tool=undo]').disabled = !undo.length
  }
  // Use the exact same placement math and per-theme storage as the full canvas.
  let direct=null,hovered=null,skipClick=false,fade
  const outline=document.createElement('div')
  outline.className='directOutline'
  outline.hidden=true
  const knob=document.createElement('button')
  knob.type='button'
  knob.className='coverResize'
  outline.append(knob)
  $('#hero').append(outline)
  function directOutline(i) {
    clearTimeout(fade)
    hovered=i
    outline.hidden=!i||!!editor||i.el.classList.contains('widgetOff')
    if(outline.hidden)return
    const {x,y,w,h}=position(i)
    Object.assign(outline.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
    knob.title='拖动调整'+i.title+'大小'
    knob.setAttribute('aria-label',knob.title)
  }
  function clearAfter(ms){
    clearTimeout(fade)
    fade=setTimeout(()=>{if(!direct)directOutline(null)},ms)
  }
  const heroNode=$('#hero')
  const atTarget=e=>entries.find(i=>i.el===e.target.closest('[data-widget]'))
  heroNode.addEventListener('pointerover',e=>{
    if(editor||direct||e.pointerType==='touch')return
    if(e.target===knob){clearTimeout(fade);return}
    const i=atTarget(e)
    if(i)directOutline(i)
    else if(hovered)clearAfter(320)
  })
  heroNode.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!direct)directOutline(null)})
  heroNode.addEventListener('pointerdown',e=>{
    if(editor||direct||!e.isPrimary||e.button!==0||e.target.closest('input,.season-note,.infoTip'))return
    skipClick=false
    const size=e.target===knob
    const i=size?hovered:atTarget(e)
    if(!i)return
    directOutline(i)
    const d=direct={i,size,id:e.pointerId,x:e.clientX,y:e.clientY,r:position(i),touch:e.pointerType==='touch',saved:layout}
    if(d.touch&&!size)d.hold=setTimeout(()=>{if(d===direct){d.ready=true;outline.classList.add('engaged')}},220)
    if(size)e.preventDefault()
  })
  function closeDirect(cancel){
    if(!direct)return
    const d=direct
    direct=null
    clearTimeout(d.hold)
    outline.classList.remove('engaged')
    if(d.active){
      skipClick=true
      if(!cancel&&scope===layoutKey()){
        const prev=db.heroLayouts
        db.heroLayouts={...prev,[scope]:layout}
        if(!save()){db.heroLayouts=prev;layout=d.saved;draw()}
      }else{layout=d.saved;draw()}
    }
    if(d.touch)clearAfter(1800)
    else clearAfter(600)
  }
  window.addEventListener('pointermove',e=>{
    const d=direct
    if(!d||e.pointerId!==d.id)return
    const {i,r}=d,dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.active){
      if(Math.hypot(dx,dy)<5)return
      if(d.touch&&!d.ready&&!d.size){closeDirect(true);return}
      d.active=true
      layout=structuredClone(d.saved)
      heroNode.setPointerCapture(d.id)
      hideHints();outline.classList.add('engaged')
    }
    if(d.size){
      const scale=r.s*(1+(dx*r.w+dy*r.h)/(r.w*r.w+r.h*r.h))
      move(i,r.x,r.y,scale)
    }else move(i,r.x+dx,r.y+dy,r.s)
    directOutline(i)
  })
  heroNode.addEventListener('touchmove',e=>{
    if((direct?.ready||direct?.active)&&e.cancelable)e.preventDefault()
  },{passive:false})
  heroNode.addEventListener('click',e=>{
    if(skipClick||e.target===knob){
      skipClick=false;e.preventDefault();e.stopImmediatePropagation()
    }
  },true)
  window.addEventListener('pointerup',e=>{if(direct?.id===e.pointerId)closeDirect(false)})
  window.addEventListener('pointercancel',e=>{if(direct?.id===e.pointerId)closeDirect(true)})
  window.addEventListener('blur',()=>{closeDirect(true);directOutline(null)})
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&direct)closeDirect(true)},true)
  window.addEventListener('resize',()=>{closeDirect(true);directOutline(null)})
  document.addEventListener('scroll',()=>{if(!direct)directOutline(null)},{passive:true})

  function mount() {
    closeDirect(true);directOutline(null)
    if (editor) return
    scope = layoutKey()
    layout = db.heroLayouts?.[scope] || {}
    observer.disconnect()
    entries = []
    function add(id, title, el, additional) {
      if (!el || el.hidden || getComputedStyle(el).display === 'none') return
      el.dataset.widget = id
      observer.observe(el)
      entries.push({ id, title, el, additional })
    }
    for (const [id, title, sel] of homeWidgets[db.theme]) add(id, title, $('#view ' + sel), false)
    for (const [id, title] of addOns) add(id, title, $('#view [data-add="' + id + '"]'), true)
    measure()
  }
  function pushUndo() {
    undo.push(structuredClone(layout))
    if (undo.length > 35) undo.shift()
  }
  function move(i, x, y, s) {
    const b = i.base
    s = bound(s, Math.min(0.55, limit(i)), limit(i))
    layout[i.id] = {
      x: bound((x - stage.x) / Math.max(1, stage.w - b.w * s), 0, 1),
      y: bound((y - stage.y) / Math.max(1, stage.h - b.h * s), 0, 1),
      s,
      off: false,
    }
    draw()
  }
  function zoom(i, delta) {
    const r = position(i),
      s = bound(r.s + delta, 0.55, limit(i))
    move(i, r.x + (r.w - i.base.w * s) / 2, r.y + (r.h - i.base.h * s) / 2, s)
  }
  function selectItem(i) {
    selected = i
    editor.querySelector('.widgetList').hidden = true
    draw()
  }
  function begin(e, i) {
    if (drag || e.button !== 0 || !e.isPrimary) return
    e.preventDefault()
    selectItem(i)
    i.box.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      i,
      x: e.clientX,
      y: e.clientY,
      r: position(i),
      resize: e.target.closest('.scaleGrip'),
      started: false,
    }
  }
  function pointerMove(e) {
    if (!drag || drag.id !== e.pointerId) return
    const { i, r, resize } = drag,
      dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.started) {
      if (Math.hypot(dx, dy) < 3) return
      pushUndo()
      drag.started = true
    }
    if (resize) {
      const factor = 1 + (dx * r.w + dy * r.h) / (r.w * r.w + r.h * r.h)
      move(i, r.x, r.y, r.s * factor)
    } else {
      let x = r.x + dx,
        y = r.y + dy
      const midX = (stage.w - r.w) / 2 + stage.x,
        midY = (stage.h - r.h) / 2 + stage.y
      const sx = Math.abs(x - midX) < 6,
        sy = Math.abs(y - midY) < 6
      editor.querySelector('.guideX').hidden = !sx
      editor.querySelector('.guideY').hidden = !sy
      move(i, sx ? midX : x, sy ? midY : y, r.s)
    }
  }
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return
    if (e.type === 'pointercancel' && drag.started) layout = undo.pop()
    drag = null
    for (const line of editor.querySelectorAll('.guideLine')) line.hidden = true
    draw()
  }
  function start() {
    if (editor) return
    closeDirect(true);directOutline(null)
    closeD()
    collapseThemes()
    hideHints()
    window.scrollTo({ top: 0, behavior: 'instant' })
    layout = structuredClone(db.heroLayouts?.[layoutKey()] || {})
    undo = []
    document.body.classList.add('arrangingHero')
    $('#view').inert = true
    $('#mast').inert = true
    $('#work').inert = true
    editor = document.createElement('div')
    editor.className = 'layoutEditorLayer'
    editor.innerHTML =
      '<div class="layoutHead"><button data-tool="cancel">取消</button><strong>' +
      deviceLabel() +
      '布局 · ' +
      names[db.theme] +
      '</strong><button data-tool="done">完成</button></div>' +
      '<div class="guideLine guideX" hidden></div><div class="guideLine guideY" hidden></div>' +
      '<div class="widgetList" hidden><small>点选添加或隐藏组件</small>' +
      entries
        .map((i) => '<button data-pick="' + i.id + '">' + i.title + '<span></span></button>')
        .join('') +
      '</div>' +
      '<div class="layoutDock"><button data-tool="list">组件</button><i></i><button data-needs data-tool="smaller" aria-label="缩小">−</button><output class="sizeRead"></output><button data-needs data-tool="larger" aria-label="放大">＋</button><i></i><button data-tool="undo">撤销</button><button data-tool="reset">还原</button></div>'
    $('#hero').append(editor)
    selected = null
    for (const i of entries) {
      const el = document.createElement('button')
      el.className = 'widgetOutline'
      el.dataset.handle = i.id
      el.setAttribute('aria-label', '移动' + i.title)
      el.innerHTML = '<span class="scaleGrip" title="拖动缩放"></span>'
      el.onpointerdown = (e) => begin(e, i)
      el.onfocus = () => selectItem(i)
      el.onclick = () => selectItem(i)
      editor.append(el)
      i.box = el
    }
    editor.onpointermove = pointerMove
    editor.onpointercancel = editor.onpointerup = editor.onlostpointercapture = end
    editor.onclick = (e) => {
      const pick = e.target.closest('[data-pick]')?.dataset.pick
      const action = e.target.closest('[data-tool]')?.dataset.tool
      const list = editor.querySelector('.widgetList')
      if (pick) {
        const i = entries.find((j) => j.id === pick)
        pushUndo()
        const opt = layout[i.id] || {}
        if (i.box.hidden) {
          if (i.additional && opt.x == null) {
            const heights = [0.28, 0.69, 0.12, 0.86, 0.5]
            const empty = heights.find((y) =>
              entries.every(
                (j) =>
                  j.box.hidden ||
                  Math.abs(position(j).y + position(j).h / 2 - stage.y - y * stage.h) >
                    (i.base.h + position(j).h) / 2 + 6,
              ),
            )
            layout[i.id] = { x: 0.5, y: empty ?? 0.5, s: 1, off: false }
          } else layout[i.id] = { ...opt, off: false }
          selectItem(i)
        } else {
          layout[i.id] = { ...opt, off: true }
          if (selected === i) selected = null
        }
        draw()
        return
      }
      if (action === 'list') {
        list.hidden = !list.hidden
        return
      }
      if (!action) {
        list.hidden = true
        return
      }
      if (action === 'cancel' || action === 'done') {
        finish(action === 'done')
        return
      }
      if (action === 'undo' && undo.length) layout = undo.pop()
      if (action === 'reset') {
        pushUndo()
        layout = {}
        selected = null
      }
      if ((action === 'smaller' || action === 'larger') && selected) {
        pushUndo()
        zoom(selected, action === 'smaller' ? -0.1 : 0.1)
      }
      list.hidden = true
      draw()
    }
    measure()
    selectItem(
      entries.find((i) => i.id === 'clock' && !i.box.hidden) || entries.find((i) => !i.box.hidden),
    )
  }
  function finish(commit) {
    if (window.frameElement?.phoneLayout) {
      window.frameElement.phoneLayout.done(commit ? structuredClone(layout) : null)
      return
    }
    const previous = db.heroLayouts
    if (commit) {
      db.heroLayouts = { ...previous, [scope]: layout }
      if (!save() && !account) {
        db.heroLayouts = previous
        return
      }
    }
    drag = null
    editor.remove()
    editor = null
    document.body.classList.remove('arrangingHero')
    $('#view').inert = false
    $('#mast').inert = false
    $('#work').inert = false
    hero()
    if (commit) toast(deviceLabel() + '布局已保存')
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if (!editor) return
      if (e.key === 'Tab') return
      e.stopImmediatePropagation()
      if (e.key === 'Escape') {
        finish(false)
        return
      }
      if (!selected) return
      const r = position(selected),
        step = e.shiftKey ? 10 : 1
      if (['+', '=', '-'].includes(e.key)) {
        pushUndo()
        zoom(selected, e.key === '-' ? -0.1 : 0.1)
      }
      if (!e.key.startsWith('Arrow')) return
      e.preventDefault()
      pushUndo()
      move(
        selected,
        r.x + step * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
        r.y + step * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')),
        r.s,
      )
    },
    true,
  )
  function resize() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!db) return
      if (layoutKey() !== scope) {
        if (editor) {
          finish(false)
          toast('屏幕类型已切换，本次编辑已取消')
        } else hero()
      } else measure()
    })
  }
  window.addEventListener('resize', resize)
  document.fonts.ready.then(resize)
  function placeTip(tip, key) {
    if (!Object.keys(layout || {}).length) return
    const a = key.getBoundingClientRect()
    Object.assign(tip.style, {
      position: 'fixed',
      inset: 'auto',
      width: 'min(330px, calc(100vw - 30px))',
      top: '0px',
      left: '0px',
      maxHeight: '60svh',
      overflow: 'auto',
    })
    const t = tip.getBoundingClientRect()
    const x = bound(a.left + a.width / 2 - t.width / 2, 12, innerWidth - t.width - 12)
    const y = bound(
      a.top > t.height + 18 ? a.top - t.height - 10 : a.bottom + 10,
      12,
      innerHeight - t.height - 12,
    )
    tip.style.left = x - t.left + 'px'
    tip.style.top = y - t.top + 'px'
  }
  function controls() {
    const here = btn('arrangeHero', '管理组件', 'PanelsTopLeft', 'editCanvas')
    const phone = media.matches ? '' : btn('phonePreview', '手机预览', 'LayoutGrid', 'editCanvas')
    return '<div class="canvasChoices">' + here + phone + '</div>'
  }
  function preview() {
    closeD()
    hideHints()
    const popup = document.createElement('dialog')
    popup.className = 'phoneCanvas'
    popup.setAttribute('aria-label', '手机布局预览')
    const frame = document.createElement('iframe')
    frame.title = '编辑手机布局'
    const resizePreview = () => {
      const s = Math.min(1, (innerHeight - 40) / 844, (innerWidth - 24) / 390)
      frame.style.transform = 'scale(' + s + ')'
      popup.style.width = 390 * s + 'px'
      popup.style.height = 844 * s + 'px'
    }
    frame.phoneLayout = {
      stamp: account?.stamp,
      state: structuredClone(db),
      done(value) {
        if (value) {
          const previous = db.heroLayouts
          db.heroLayouts = { ...previous, [db.theme + '-phone']: structuredClone(value) }
          if (!save() && !account) {
            db.heroLayouts = previous
            return
          }
          toast('手机布局已保存')
        }
        popup.close()
      },
    }
    popup.onclose = () => {
      window.removeEventListener('resize', resizePreview)
      popup.remove()
    }
    popup.onclick = (e) => {
      if (e.target === popup) popup.close()
    }
    window.addEventListener('resize', resizePreview)
    resizePreview()
    frame.src = '/home?layoutPreview=phone'
    popup.append(frame)
    document.body.append(popup)
    popup.showModal()
  }
  function startFrame() {
    const bridge = window.frameElement?.phoneLayout
    if (!bridge) return false
    if (bridge.stamp !== account?.stamp) {
      bridge.done(null)
      return true
    }
    db = structuredClone(bridge.state)
    initSpaces()
    hero()
    start()
    return true
  }
  return {
    start,
    mount,
    controls,
    preview,
    startFrame,
    deviceLabel,
    placeTip,
    prefs,
    setPrefs,
    get interacting() {return !!direct},
    get editing() {
      return !!editor
    },
  }
})()

;
// The task board belongs to the account, independently of removable desktop pages.
// A root owns its list membership. Descendants follow it when a branch moves.
const Todos = (() => {
  const active=()=>pageId==='@todo'
  const destination=(id,initial=false)=>{
    if (initial && new URLSearchParams(location.search).get('open')==='todo') return '@todo'
    if (id==='@todo') return id
    if (account && id==='@dashboard' && Modules.page()) return Modules.page()
    if (account && Modules.virtual(id)) return id
    return db.pages.find(p=>p.id===id)?.id || db.pages[0].id
  }
  // Count Unicode code points like the Python validator. Never truncate the saved text.
  function taskText(text,existing='') {
    let title=text.trim(),note=existing.trim()
    if(title.includes('\n') || [...title].length>180){
      if(title!==note)note=title+(note?'\n\n'+note:'')
      const first=[...title.split('\n',1)[0].trim()]
      title=first.length>36?first.slice(0,36).join('')+'…':first.join('')
    }
    return [...note].length>5000?null:{title,note}
  }
  function notePreview({title,note}) {
    if(!note)return ''
    const prefix=title.replace(/\s/g,'').replace(/…$/,'')
    if(prefix && note.slice(0,512).replace(/\s/g,'').startsWith(prefix))
      return '查看全文 · '+[...note].length+' 字'
    return [...note.slice(0,320)].slice(0,160).join('')
  }
  function titleField(value='',placeholder='') {
    return '<label class="field">任务名称<textarea class="tdText" rows="1" name="title" required autofocus placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>'+
      '<small class="tdHint" role="status"></small></label>'
  }
  const tooLong='备注最多 5000 字，请缩短或分成多条待办'
  function textHint(form,text=form.elements.title.value) {
    const fields=taskText(text,form.elements.note?.value)
    const hint=form.querySelector('.tdHint')
    hint.classList.toggle('tdError',!fields)
    hint.textContent=!fields?tooLong:fields.title!==text.trim()?'将用首行生成标题，全文存入备注':''
    const counter=form.querySelector('.tdCount')
    if(counter)counter.textContent=[...form.elements.note.value].length+' / 5000'
  }
  function merge(board,incoming) {
    for (const name of incoming.lists) if (!board.lists.includes(name)) {
      board.lists.push(name)
      if(incoming.homeHidden?.includes(name))(board.homeHidden??=[]).push(name)
    }
    const taken=new Set(board.todos.map(t=>t.id)), ids=new Map()
    for(const t of incoming.todos) {
      const id=taken.has(t.id)?uid():t.id
      ids.set(t.id,id)
      taken.add(id)
    }
    for (const t of incoming.todos) board.todos.push({...t,id:ids.get(t.id),parent:ids.get(t.parent)||''})
  }
  // Migrate lazily, including local guest drafts. Only save on the next user edit.
  function prepare(home) {
    const board=home.todo??={todos:[],lists:[]}
    for(const p of home.pages) {
      if(p.todos?.length) {
        let name=''
        if(p.id!=='notes') {
          const base=p.name.trim().slice(0,48)||'原清单'
          name=base
          let n=1
          while(['*','收集箱','全部清单',...board.lists].includes(name)) name=base+' · '+ ++n
        }
        const todos=p.todos.map(t=>t.parent||!name?t:{...t,bucket:name})
        merge(board,{todos,lists:name?[name]:[]})
      }
      delete p.todos
    }
  }
  function tabs() {
    const monitor=account&&Modules.page()
    const pages=monitor?db.pages.filter(p=>p.id!==monitor):db.pages
    const entries=pages.map(x=>btn('page',x.name,'',pageId===x.id?'selected':'',x.id))
    const n=db.todo.todos.filter(t=>!t.done && t.due && t.due<=today()).length
    entries.splice(1,0,'<button type="button" data-act="tasks" class="tdTab'+(active()?' selected':'')+'" '+
      (active()?'aria-current="page" ':'')+'title="今天到期或已经逾期 '+n+' 项">'+ico('ListChecks',16)+'待办'+
      '<small class="tdCount"'+(!n?' hidden':'')+'>'+n+'</small></button>')
    if(account){
      const notes=pages.findIndex(p=>p.id==='notes'||p.name==='随手记')
      const after=notes<0?entries.length:notes+1+(notes>=1?1:0)
      entries.splice(after,0,...Modules.tabs())
    }
    return entries.join('')
  }
  const today = () => dayKey(Date.now())
  const offset = (key, days) => new Date(Date.parse(key) + days * DAY).toISOString().slice(0, 10)
  const short = key => {
    const [y,m,d] = key.split('-')
    return (today().startsWith(y) ? '' : y + '年') + Number(m) + '月' + Number(d) + '日'
  }
  const pretty = key => key === today() ? '今天' : key === offset(today(),1) ? '明天' : short(key)
  // A child follows its root even when its parent has no due date.
  function categories(board){
    const byId=new Map(board.todos.map(t=>[t.id,t]))
    return task=>{
      for(let i=0;task?.parent && i<8;i++)task=byId.get(task.parent)
      return task?.bucket||''
    }
  }
  function setHidden(board,names){
    if(names.length)board.homeHidden=names
    else delete board.homeHidden
  }
  // The empty bucket is still the API inbox. Its undated items carry over
  // until the Beijing calendar day after completion, without changing due.
  const categoryName=name=>name||'默认待办'
  function inDay(task,name,day){
    if(task.due)return task.due===day
    return !name&&(!task.done||dayKey(task.done)===day)
  }
  function onHome(board,day,category=categories(board)){
    const hidden=new Set(board.homeHidden)
    return board.todos.filter(t=>{
      const name=category(t)
      return (!name||!hidden.has(name))&&inDay(t,name,day)
    })
  }
  function search(term) {
    const category=categories(db.todo)
    return db.todo.todos.filter(t=>[t.title,t.note,t.due,categoryName(category(t)),!category(t)?'收集箱':''].some(v=>includesText(v,term)))
      .map(t=>({key:t.id,title:t.title,detail:categoryName(category(t))+' · '+(t.done?'已完成':t.due?pretty(t.due):'无日期')}))
  }
  function read(note) {
    show(note.title,'<p class="read">'+esc(note.note||'暂无内容')+'</p><div class="tdNoteActions">'+
      btn('edit','编辑笔记','Pencil','solid',note.id)+btn('fromNote','创建待办','ListChecks','',note.id)+'</div>')
  }
  // The task editor, drag handlers, image upload and import/export share one request.
  let loading=null,ready=false
  function load(){
    if(loading)return loading
    const app=document.getElementById('zx-app')
    const script=document.createElement('script')
    script.nonce=app.nonce
    script.src=app.dataset.tasks
    loading=new Promise((resolve,reject)=>{
      script.onload=()=>{
        if(Todos.screen===screen){reject();return}
        ready=true
        if(active())panel()
        resolve()
      }
      script.onerror=reject
    }).catch(()=>{
      script.remove()
      loading=null
      const retry=$('#loadTasks')
      if(retry)retry.textContent='待办加载失败，点击重试'
      else toast('待办加载失败，请重试')
    })
    document.head.append(script)
    return loading
  }
  function screen(){
    load()
    return '<button type="button" id="loadTasks" class="solid" data-act="tasks">正在加载待办…</button>'
  }
  const invoke=name=>(...args)=>load().then(()=>{if(ready)Todos[name](...args)})
  let badgeDay=today()
  const badgeTimer=setInterval(()=>{
    if(ready)return clearInterval(badgeTimer)
    if(!db||badgeDay===today())return
    badgeDay=today()
    const tabs=$('#bar .tabs')
    if(tabs)tabs.innerHTML=Todos.tabs()
  },30000)
  return {taskText,notePreview,titleField,textHint,tooLong,load,active,categories,categoryName,inDay,setHidden,onHome,prepare,merge,destination,tabs,search,read,today,offset,pretty,short,screen,
    busy:()=>false,open:invoke('open'),start:invoke('start'),create:invoke('create'),fromNote:invoke('fromNote')}
})()

;
// A category is stored only on the root. The badge and the drop targets use
// the same palette on the cover and in every task view.
const TaskCategory=(()=>{
 const palette=['#278568','#4676bd','#b56b29','#9460ae','#bb5265','#24828c','#78862b','#7365c3']
 function color(name){
  if(!name)return '#697888'
  const i=db.todo.lists.indexOf(name)
  return palette[i]||'hsl('+Math.round(i*137.508%360)+' 48% 48%)'
 }
 function badge(name){
  return '<span class="categoryBadge" style="--category:'+color(name)+'"><b>'+esc(Todos.categoryName(name))+'</b></span>'
 }
 const tip=name=>Todos.categoryName(name)+' · 点击或拖动切换分类'
 function button(name,t){
  return '<button type="button" class="tdTag" data-category-task="'+esc(t.id)+'" title="'+esc(tip(name))+'" aria-label="'+esc(t.title+'，'+tip(name))+'">'+badge(name)+'</button>'
 }
 function paint(el,name,t){
  el.dataset.categoryTask=t.id
  el.title=tip(name)
  el.setAttribute('aria-label',t.title+'，'+tip(name))
  el.innerHTML=badge(name)
 }
 function selection(el){
  const board=db.todo,byId=new Map(board.todos.map(t=>[t.id,t]))
  const task=byId.get(el.dataset.categoryTask)
  if(!task)return
  let root=task
  for(let i=0;root?.parent&&i<8;i++)root=byId.get(root.parent)
  if(!root||root.parent)return
  return {board,task,root,names:['',...board.lists],from:root.bucket||'',home:!!el.closest('#focusRows')}
 }
 function choices(s){
  const hidden=new Set(s.board.homeHidden)
  return s.names.map((name,i)=>'<button type="button" data-category-index="'+i+'" aria-pressed="'+(s.from===name)+'">'+
   badge(name)+(name&&hidden.has(name)&&$('#study')?'<small>首页隐藏</small>':'')+'</button>').join('')
 }
 function move(s,index){
  const name=s.names[index],{board,root,task}=s
  if(name===undefined||name===s.from)return
  const apply=()=>{
   if(db.todo!==board||!board.todos.includes(root)||root.parent||(root.bucket||'')!==s.from||
      (name&&!board.lists.includes(name)))return toast('待办已更新，请重新选择')
   const hidden=name&&board.homeHidden?.includes(name)&&$('#study')
   const leaving=s.home&&!Todos.inDay(task,name,Todos.today())
   const message='已移至「'+Todos.categoryName(name)+'」'+(hidden?'，该分类在首页隐藏':leaving?'，未设日期，可在待办页查看':'')
   if(Todos.changeCategory)Todos.changeCategory(root,name,message)
   else{
    if(name)root.bucket=name
    else delete root.bucket
    toast(save()?message:'本机保存失败，请保持页面打开')
   }
  }
  if(task!==root){
   show('切换整组分类','<p class="tdSubject">子任务跟随上级。「'+esc(root.title)+'」和全部子任务将一起移至「'+esc(Todos.categoryName(name))+'」。</p>',()=>{closeD();apply()},'移动整组')
  }else apply()
 }
 function choose(el){
  const s=selection(el)
  if(!s)return
  show('切换分类','<div class="categoryPicker"><strong>'+esc(s.task.title)+'</strong><div class="categoryTargets">'+choices(s)+'</div>'+
   (s.names.length===1?'<small>在待办页点「＋ 分类」添加其他分类。</small>':'')+'</div>')
  mod.querySelector('.categoryTargets').onclick=e=>{
   const item=e.target.closest('[data-category-index]')
   if(!item)return
   closeD();move(s,item.dataset.categoryIndex)
  }
 }
 let drag=null,suppressDrop=false
 function startDrag(d){
  const tray=document.createElement('div')
  tray.className='categoryTray'
  tray.innerHTML='<strong>拖到分类后松开</strong><div class="categoryTargets">'+choices(d)+'</div>'
  document.body.append(tray)
  const rect=d.el.getBoundingClientRect()
  const above=rect.top>innerHeight-rect.bottom
  const room=(above?rect.top:innerHeight-rect.bottom)-24
  tray.style.maxHeight=Math.max(80,room)+'px'
  tray.style.left=Math.max(8,Math.min(rect.right-tray.offsetWidth+24,innerWidth-tray.offsetWidth-8))+'px'
  tray.style.top=(above?rect.top-tray.offsetHeight-10:rect.bottom+10)+'px'
  const ghost=document.createElement('div')
  ghost.className='categoryGhost'
  ghost.textContent=d.task.title
  document.body.append(ghost)
  d.el.classList.add('movingCategory')
  d.tray=tray;d.ghost=ghost
 }
 function target(d,e){
  const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-category-index]')
  return item&&d.tray.contains(item)?item:null
 }
 function finish(e){
  const d=drag
  if(!d||(e.pointerId!=null&&e.pointerId!==d.id))return
  drag=null
  const item=d.tray&&e.type==='pointerup'&&target(d,e)
  d.el.classList.remove('movingCategory')
  d.tray?.remove();d.ghost?.remove()
  if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)
  // Touch browsers send a click after pointerup. A tap should open the
  // picker only on that click, and dropping must not click through the tray.
  suppressDrop=!!d.tray||e.type!=='pointerup'
  if(item)move(d,item.dataset.categoryIndex)
 }
 document.addEventListener('pointerdown',e=>{
  suppressDrop=false
  const el=e.target.closest('.tdTag')
  if(!el||!e.isPrimary||e.button!==0||drag)return
  const s=selection(el)
  if(!s)return
  e.preventDefault()
  el.setPointerCapture(e.pointerId)
  drag={...s,el,id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 document.addEventListener('pointermove',e=>{
  const d=drag
  if(!d||d.id!==e.pointerId)return
  if(!d.tray){
   if(Math.hypot(d.x-e.clientX,d.y-e.clientY)<5)return
   startDrag(d)
  }
  d.ghost.style.transform='translate('+Math.max(4,Math.min(innerWidth-d.ghost.offsetWidth-4,e.clientX+14))+'px,'+(e.clientY+14)+'px)'
  const area=d.tray.querySelector('.categoryTargets'),rect=area.getBoundingClientRect()
  if(e.clientX>rect.left&&e.clientX<rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom){
   if(e.clientY<rect.top+16)area.scrollTop-=10
   if(e.clientY>rect.bottom-16)area.scrollTop+=10
  }
  const active=target(d,e)
  if(active!==d.over){
   d.over?.classList.remove('categoryOver')
   active?.classList.add('categoryOver')
   d.over=active
  }
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,finish)
 window.addEventListener('blur',finish)
 document.addEventListener('click',e=>{
  if(suppressDrop&&e.detail>0){
   suppressDrop=false;e.preventDefault();e.stopImmediatePropagation();return
  }
  const el=e.target.closest('.tdTag')
  if(el)choose(el)
 },true)
 function addShortcut(form){
  form.classList.add('tdAddForm')
  const submit=form.querySelector('[type=submit]')
  submit.setAttribute('aria-keyshortcuts','Control+Enter')
  submit.insertAdjacentHTML('beforeend','<kbd>Ctrl + Enter</kbd>')
 }
 document.addEventListener('keydown',e=>{
  if(drag&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(e);return}
  if(e.isComposing||e.keyCode===229||e.key!=='Enter'||e.altKey||e.shiftKey||e.metaKey||e.defaultPrevented)return
  const form=e.target.closest('form.tdAddForm,form.tdQuick,form.tdEditor')
  if(form){
   if(e.ctrlKey){
    e.preventDefault()
    if(!e.repeat&&!mod.dataset.uploading)form.requestSubmit()
   }else if(e.target.matches('[name=title]'))e.preventDefault()
   return
  }
  if(!e.ctrlKey||e.repeat||drag||document.querySelector('dialog[open]')||HomeCanvas.editing||
     e.target.closest('textarea,input,select,[contenteditable=true],#nb'))return
  if(document.body.classList.contains('floatStudy')&&$('#work').getBoundingClientRect().top>innerHeight*.5){
   e.preventDefault();Study.quickAdd()
  }else if(Todos.active()&&$('#work').getBoundingClientRect().top<=innerHeight*.5){
   e.preventDefault();Todos.create()
  }
 },true)
 return {badge,button,paint,addShortcut,busy:()=>!!drag}
})()

;
// The board is one account document. Membership is shared, every arrangement
// lives under either desktop or phone. Resolve disjoint edits on a stale rev,
// but leave genuine conflicts to the existing account conflict dialog.
function reconcileHome(base, mine, other) {
  const equal=(a,b)=>a===b || (
    a!=null && b!=null && typeof a==='object' && typeof b==='object' &&
    Array.isArray(a)===Array.isArray(b) && Object.keys(a).length===Object.keys(b).length &&
    Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k])))
  const conflict=Symbol()
  function choose(b,m,o) {
    if(equal(m,b))return o
    if(equal(o,b)||equal(m,o))return m
    throw conflict
  }
  function split(data){
    const {mix,heroLayouts={},heroPrefs={},study={},...rest}=data
    const parts={rest,heroLayouts,heroPrefs,study,views:{}}
    if(mix){
      const {prefs,...tree}=mix
      parts.contents={...tree,prefs:{}}
      for(const [id,{desktop,phone,...common}] of Object.entries(prefs)){
        parts.contents.prefs[id]=common
        parts.views[id]={desktop,phone}
      }
    }
    return parts
  }
  try {
    const a=split(base),b=split(mine),c=split(other)
    const result=structuredClone(choose(a.rest,b.rest,c.rest))
    for(const field of ['heroLayouts','heroPrefs','study']){
      for(const k of new Set([a,b,c].flatMap(x=>Object.keys(x[field])))){
        const setting=choose(a[field][k],b[field][k],c[field][k])
        if(setting!==undefined)(result[field]??={})[k]=setting
      }
    }
    const body=choose(a.contents,b.contents,c.contents)
    if(body){
      result.mix=structuredClone(body)
      for(const id of new Set([a,b,c].flatMap(x=>Object.keys(x.views)))){
        for(const device of ['phone','desktop']){
          const layout=choose(a.views[id]?.[device],b.views[id]?.[device],c.views[id]?.[device])
          if(layout===undefined)continue
          if(!result.mix.prefs[id])throw conflict
          result.mix.prefs[id][device]=layout
        }
      }
    }
    return structuredClone(result)
  }catch(err){
    if(err!==conflict)throw err
    return null
  }
}

// Existing account homes stay intact. Derive the first mixed board from
// the same root, links and folder hierarchy until its first deliberate edit.
function accountBoard(home){
  const tree={version:1,items:[],pins:[],prefs:{desk:{groups:['常用'],art:'land13',skin:'mist'},home:{groups:['快捷访问']}}}
  const root=home.pages.find(p=>p.id==='home')
  if(!root)return tree
  const spaces=[home.company,...(home.spaces||[])].filter(Boolean)
  if(home.company&&!home.company.parentId)spaces[0]={...home.company,parentId:'home',slot:0}
  const queue=[[root,'desk']]
  const seen=new Set(),keys=new Map(),reserved=new Set(['desk','home',...spaces.map(s=>s.id),...[root,...spaces].flatMap(p=>p.items.map(i=>i.id))])
  function key(id){
    if(id!=='desk'&&id!=='home')return id
    let alt='shortcut_'+id
    while(reserved.has(alt))alt+='_'
    if(!keys.has(id))keys.set(id,alt)
    return keys.get(id)
  }
  for(const [page,parent] of queue){
    if(seen.has(page.id))continue
    seen.add(page.id)
    const groups=tree.prefs[parent].groups
    const order=page.items.filter(n=>n.kind!=='almanac')
    for(const f of spaces.filter(f=>f.parentId===page.id).sort((a,b)=>a.slot-b.slot))order.splice(f.slot??order.length,0,f)
    for(const n of order){
      const folder=!!n.parentId,id=key(n.id),group=groups[0]
      const size=n.size||(folder?'2x1':'1x1')
      const kind=folder?'folder':n.kind
      const row={id,parent,group,kind,name:(folder?n.name:n.title)||'未命名',url:n.url||'',
        icon:n.icon|| (folder?'Folder':'Globe'),color:Math.abs(Number(n.tone)||0)%8,
        size:(page.list??home.list)?'wide':size==='2x2'?'square':size==='1x1'?'icon':'bar',
        iconMode:n.iconMode||(n.symbol?'preset':'site'),tag:n.group||''}
      for(const field of ['pictureFit','pictureX','pictureY','pictureZoom','symbol']){
        if(n[field]!=null)row[field]=n[field]
      }
      for(const device of ['desktop','phone']){
        if(page.list??home.list)continue
        const slot=page.cells?.[n.id]
        if(slot==null&&size==='1x1')continue
        const layout=tree.prefs[parent][device]??={}
        if(slot!=null)(layout.slots??={})[id]=slot
        if(size!=='1x1'){
          const cols=parent==='desk'&&device==='desktop'?8:4
          ;(layout.boundsByTile??={})[id]={fraction:2/cols,rows:size==='2x2'?2:1,height:70}
        }
      }
      if(n.note)row.text=n.note
      if(n.iconData)row.iconData=n.iconData
      tree.items.push(row)
      if(n.star)tree.pins.push(id)
      if(folder){tree.prefs[id]={groups:['收藏']};queue.push([n,id])}
    }
  }
  return tree
}
function normalizeHome(home){
  const copy=structuredClone(home)
  const root=copy.pages.find(p=>p.id==='home')
  if(root&&['工作导航','我的收藏'].includes(root.name))root.name='快捷访问'
  copy.mix??=accountBoard(copy)
  return copy
}

// The legacy home subtree remains in the document for rollback, never a second live destination.
function isMixed(p){
 const visited=new Set()
 while(p&&!visited.has(p.id)){
  if(p.id==='home')return true
  visited.add(p.id)
  p=p.parentId&&spaceBy(p.parentId)
 }
 return false
}

;
const mixFrame=$('#mix'),frameApi=()=>mixFrame.contentWindow?.panelApi
function mixState(){return db.mix}
function pins(){
 const s=mixState()
 return s.pins.map(id=>s.items.find(n=>n.id===id)).filter(Boolean)
}
function shortcuts(){
 const root=db.mix.items.filter(r=>r.parent==='desk')
 const folder=root.find(n=>n.kind==='folder')
 const links=root.filter(n=>n.kind==='link').map(n=>({...n,title:n.name,star:db.mix.pins.includes(n.id)}))
 const other=db.pages.filter(p=>p.id!=='home').flatMap(p=>p.items).filter(i=>i.kind==='link')
 return [...(folder?[{...folder,kind:'office',title:folder.name}]:[]),...[...links,...other].sort((a,b)=>Number(!!b.star)-Number(!!a.star)).slice(0,3)]
}
function paintPins(){
 const el=$('#view .ribbon')
 if(!el)return
 const size=db.ribbonCols?.[pinKey()]||1
 el.classList.toggle('paired',size===2)
 el.innerHTML=pins().map(r=>'<button type="button" data-act="openPin" data-v="'+esc(r.id)+'">'+ico(r.kind==='folder'?'FolderOpen':r.kind==='link'?'Link':'StickyNote',16)+'<span>'+esc(r.name)+'</span>'+ico(r.kind==='folder'?'ChevronRight':'ArrowUpRight',14)+'</button>').join('')||btn('page','设置快捷访问','Plus','','home')
}
function pinKey(){return db.theme+'-'+(HomeCanvas.deviceLabel()==='手机'?'phone':'desktop')}
function pinOptions(){
 const key=pinKey(),enabled=db.heroLayouts?.[key]?.mixBar?.off===false
 return '<label class="field"><span><input type="checkbox" name="ribbonMode" value="1" '+(enabled?'checked':'')+'>显示首屏快捷访问条</span></label>'
}
function applyPins(x){
 const key=pinKey(),maps=db.heroLayouts??={},layout=maps[key]??={}
 const phone=key.endsWith('phone')
 layout.mixBar={x:phone?.5:db.theme===2?.05:.03,y:phone?.48:.5,s:phone?.8:1,...layout.mixBar,off:!Number(x.ribbonMode)}

}
function mixPanel(){
 if(!$('#boardStatus')){
  const b=document.createElement('button')
  b.id='boardStatus'
  b.type='button'
  b.dataset.act='profile'
  b.innerHTML='<i></i><span>'+(account?'同步中':'登录同步')+'</span>'
  b.title=account?'账号同步':'登录或注册'
  $('#bar').append(b)
  if(account)syncHome.paint()
 }
 const show=pageId==='home'
 $('#work').classList.toggle('mixMode',show)
 $('#content').hidden=show
 mixFrame.hidden=!show&&!mixFrame.classList.contains('atCover')
 if(show&&scrollY>0)loadDesk()
 return show
}
function showDesk(action,value){
 if(pageId!=='home'){pageId='home';panel()}
 down()
 const open=()=>{if(action==='search')frameApi()?.search(value)}
 if(action==='search')loadDesk(open)
}
function launchPin(id){
 const r=mixState().items.find(n=>n.id===id)
 if(!r)return showDesk()
 if(r.kind==='link'&&safe(r.url)){window.open(safe(r.url),'_blank','noopener,noreferrer');return}
 mixFrame.classList.add('atCover');mixFrame.hidden=false;document.body.classList.add('hasSheet')
 const open=()=>frameApi()?.openPinned(id)
 loadDesk(open)
}
window.deskBridge={
 searchText:TextSearch,
 coverWheelTail,
 home:()=>{up();$('#down').focus({preventScroll:true})},
 dismiss(){mixFrame.classList.remove('atCover');document.body.classList.remove('hasSheet');mixFrame.hidden=pageId!=='home'},
 art:name=>images.find(src=>src.includes('/art/'+name+'-')),
 reduceUpload,getSiteIcon,lookupSite,availableIcon,
 clock:()=>SunClock.calc(Date.now(),db.place),
 read:()=>structuredClone(db.mix),
 update(board){
  const before=db.mix
   db.mix=structuredClone(board)
   if(!save()){db.mix=before;return false}
  if(!HomeCanvas.editing){paintPins();paintShortcuts()}
  return true
 },
 wall(){return db.theme===2?sceneSrc(displayScene(currentSolar()).image):db.theme===0?images[db.scene]:db.theme===1?images[1]:null}
}
// The cover is usable before the iframe arrives. The last explicit action wins.
let deskAction=null
const deskUrl=$('#zx-app').dataset.desk
function loadDesk(action){
 if(frameApi()){action?.();return}
 if(action)deskAction=action
 if(mixFrame.hasAttribute('src'))return
 mixFrame.title='正在加载快捷访问'
 mixFrame.src=deskUrl
}
mixFrame.addEventListener('load',()=>{
 if(!mixFrame.hasAttribute('src'))return
 if(!frameApi()){
  mixFrame.removeAttribute('src')
  deskAction=null
  window.deskBridge.dismiss()
  toast('快捷访问加载失败，请重新点击快捷访问')
  return
 }
 mixFrame.title='快捷访问面板'
 const action=deskAction
 deskAction=null
 action?.()
})
function startMix(){
 const jump=location.hash==='#desk'||location.hash==='#work'
 const warm=()=>{if(pageId==='home')loadDesk()}
 if(jump){
  warm()
  requestAnimationFrame(()=>$('#work').scrollIntoView({behavior:'instant'}))
 }
 // PageDown, scrollbar and touch gestures can bypass the down button.
 window.addEventListener('scroll',()=>{if(scrollY>0)warm()},{passive:true})
 const later=()=>requestAnimationFrame(()=>{
  if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:850})
  else setTimeout(warm,160)
 })
 if(document.readyState==='complete')later()
 else window.addEventListener('load',later,{once:true})
}

;
// Authenticated edition only. Never accept the owner ID from form data.

const syncHome = !account ? null : (() => {
  const { uid: user, stamp, name } = account
  const prefix = 'zhixu10/user/' + user + '/'
  const tabKey = prefix + 'tab'
  let token = sessionStorage.getItem(tabKey) || uid()
  const key = () => prefix + 'draft/' + token
  function readDraft() {
    const own = localStorage.getItem(key())
    if (own) return JSON.parse(own)
    // Closed windows can leave a local draft. Never overwrite a concurrent tab's draft.
    const other = Object.keys(localStorage).find((k) => k.startsWith(prefix + 'draft/'))
    return other ? JSON.parse(localStorage.getItem(other)) : null
  }
  let pending = readDraft(),
    rev = account.rev,
    changed = account.updated
  let confirmed = normalizeHome(account.data)
  sessionStorage.setItem(tabKey, token)
  let busy = false,
    conflict = null,
    queued = null,
    task,
    phase = 'ok',
    problem = '',
    paused = false
  const messages = {
    ok: '已同步',
    saving: '同步中…',
    pending: '等待同步',
    offline: '暂时离线',
    conflict: '版本冲突',
    new: '账号有更新',
    error: '同步未完成',
  }
  const labels = () => messages[phase]
  const time = (ms) =>
    new Date(ms).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  const panelOpen = () => mod.open && !!mod.querySelector('.sync-panel')
  function paint() {
    const avatar = document.querySelector('#mast .avatar')
    if (avatar) {
      avatar.dataset.sync = phase
      avatar.title = '账号同步 · ' + labels()
      avatar.setAttribute('aria-label', avatar.title)
      avatar.textContent = name.slice(0, 1).toUpperCase()
    }
    const head = document.querySelector('#study .headPic')
    if (head) {
      head.title = name + ' · ' + labels()
      head.setAttribute('aria-label', head.title)
      head.querySelector('i').textContent = name.slice(0, 1).toUpperCase()
    }
    const boardStatus = document.querySelector('#boardStatus')
    if (boardStatus) {
      boardStatus.dataset.sync = phase
      boardStatus.title = name + ' · ' + HomeCanvas.deviceLabel() + '布局 · ' + labels()
      boardStatus.setAttribute('aria-label',boardStatus.title)
      boardStatus.querySelector('span').textContent = labels()
    }
    const badge = document.querySelector('#tdSync')
    if (badge) { badge.dataset.sync = phase; badge.textContent = labels() }
    const pill = document.querySelector('#syncPill')
    if (pill) {
      pill.dataset.sync = phase
      pill.hidden = ['ok', 'saving'].includes(phase)
      pill.textContent = labels()
    }
    if (panelOpen()) mod.querySelector('.sync-panel').innerHTML = content()
  }
  function state(next, msg = '') {
    phase = next
    problem = msg
    paint()
  }
  function content() {
    const other = conflict || queued
    return (
      '<div class="sync-hd"><div><strong>' +
      esc(name) +
      '</strong> <span class="sync-chip" data-sync="' +
      phase +
      '">' +
      labels() +
      '</span><p class="sync-sub">' +
      (conflict ? '本机基于版本 ' + rev : '账号版本 ' + rev + ' · ' + time(changed)) +
      '</p></div><button type="button" data-sync-act="refresh" class="sync-btn">刷新</button></div>' +
      (other
        ? '<div class="sync-alert"><strong>' +
          (conflict ? '两台设备都修改了首页' : '另一台设备更新了首页') +
          '</strong><p>账号版本 ' +
          other.rev +
          ' · ' +
          time(other.updated) +
          (conflict ? '。使用账号版本前会自动下载本机副本。' : '') +
          '</p><div class="sync-act">' +
          (conflict
            ? '<button type="button" class="sync-btn" data-sync-act="mine">保留本机版本</button>'
            : '') +
          '<button type="button" class="sync-btn is-gold" data-sync-act="theirs">使用账号版本</button></div></div>'
        : '') +
      (problem ? '<p class="sync-alert">' + esc(problem) + '</p>' : '') +
      '<div class="sync-scope"><p>文件夹、内容和首屏收藏随账号同步。电脑和手机分别保存排序、留白、大小和浮窗位置。</p></div>' +
      settingsLinks() +

      '<div class="sync-ft"><button type="button" class="sync-btn" data-sync-act="download">下载本机副本</button><button type="button" class="sync-btn" data-sync-act="import">导入副本</button><button type="button" class="sync-link" data-sync-act="logout">退出登录</button></div>'
    )
  }
  function open() {
    show('账号同步', '<section class="sync-panel">' + content() + '</section>')
    if (!busy && !conflict && !queued) void run()
  }
  function pack() {
    const { records, ...data } = db
    return data
  }
  function render(data, initial = false) {
    const previous = pageId
    db = { ...normalizeHome(data), records: db?.records || account.records }
    resetBoard()
    previewIndex = null
    month = selected = null
    initSpaces()
    pageId = Todos.destination(initial ? db.landing : previous, initial)
    category = q = oq = section = ''
    followNow = true
    if(initial)Study.mount()
    hero()
    panel()
    frameApi()?.receive(db.mix)
    paint()
  }
  function store() {
    try {
      localStorage.setItem(key(), JSON.stringify(pending))
      return true
    } catch {
      toast('本机存储不足，请保持页面打开直到同步完成')
      return false
    }
  }
  function clearDraft(change) {
    for (const k of Object.keys(localStorage)) {
      if (
        k.startsWith(prefix + 'draft/') &&
        JSON.parse(localStorage.getItem(k) || 'null')?.change === change
      )
        localStorage.removeItem(k)
    }
  }
  function saveDraft() {
    const data = JSON.parse(JSON.stringify(pack()))
    const old = pending?.change
    pending = { base: rev, change: uid(), data }
    const stored = store()
    if (stored && old) clearDraft(old)
    if (conflict) {
      state('conflict')
      return true
    }
    state('pending')
    schedule(250)
    return true
  }
  function schedule(ms) {
    clearTimeout(task)
    task = setTimeout(run, ms)
  }
  async function request(path, options = {}) {
    const response = await fetch('/api/' + path, {
      ...options,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...options.headers, 'X-Session': stamp },
      signal: AbortSignal.timeout(path.startsWith('todo/export') ? 180000 : path==='todo/images' ? 60000 : 8500),
    })
    if (response.status === 401) {
      paused = true
      location.replace('/login')
      throw Error('expired')
    }
    return response
  }
  function idle() {
    return (
      !HomeCanvas.editing && !HomeCanvas.interacting && !frameApi()?.busy() && !document.querySelector('.phoneCanvas[open]') &&
      !gesture && !Study.busy() && !Todos.busy() && !TaskCategory.busy() &&
      !organizing &&
      !office.open &&
      (!mod.open || panelOpen()) &&
      !q &&
      !document.activeElement?.matches('input,textarea,select')
    )
  }
  function accept(other) {
    confirmed = normalizeHome(other.data)
    rev = other.rev
    changed = other.updated
    queued = conflict = null
    render(confirmed)
    state('ok')
  }
  function incoming(other) {
    if (other.rev <= rev) return
    if (pending) {
      if (other.change === pending.change) {
        clearDraft(pending.change)
        pending = null
        confirmed = normalizeHome(other.data)
        rev = other.rev
        changed = other.updated
        state('ok')
        return
      }
      if (!idle()) {
        queued = other
        state('new')
        return
      }
      if (pending.base === rev && confirmed) {
        const remote = normalizeHome(other.data)
        const combined = reconcileHome(confirmed,pending.data,remote)
        if (combined) {
          confirmed = remote
          rev = other.rev
          changed = other.updated
          queued = null
          render(combined)
          saveDraft()
          return
        }
      }
      conflict = other
      queued = null
      state('conflict')
    } else if (idle()) {
      accept(other)
      toast('已同步另一台设备的首页')
    } else {
      queued = other
      state('new')
    }
  }
  async function run() {
    if (paused || busy || conflict) return
    // An update received mid-drag must never replace the board under the pointer.
    if (queued) {
      if (!idle()) { schedule(450); return }
      const remote = queued
      queued = null
      incoming(remote)
      if (!conflict) schedule(pending ? 0 : 5000)
      return
    }
    busy = true
    const sent = pending
    if (sent) state('saving')
    try {
      const r = sent
        ? await request('home', { method: 'PUT', body: JSON.stringify(sent) })
        : await request('home?since=' + rev)
      if (r.status === 409) {
        incoming(await r.json())
        return
      }
      if ([413, 422].includes(r.status)) {
        state(
          'error',
          r.status === 413
            ? '首页数据过大，请减少上传的图片后再保存。'
            : '格式不受支持，修改已留在本机，请先下载副本。',
        )
        return
      }
      if (!r.ok) throw Error('network')
      if (sent) {
        const result = await r.json()
        confirmed = normalizeHome(sent.data)
        rev = result.rev
        changed = result.updated
        clearDraft(sent.change)
        if (pending?.change === sent.change) pending = null
        else if (pending) {
          pending.base = rev
          store()
        }
        state(pending ? 'pending' : 'ok')
      } else if (r.status !== 204) incoming(await r.json())
      else if (!pending && !queued) state('ok')
    } catch {
      if (!paused)
        state(
          'offline',
          pending ? '本机改动尚未同步，恢复连接后自动重试。' : '暂时无法检查其他设备的更新。',
        )
    } finally {
      busy = false
      if (!paused && !conflict && phase !== 'error')
        schedule(phase === 'offline' ? 5000 : queued ? 450 : pending ? 100 : 5000)
    }
  }
  function download() {
    const a = document.createElement('a')
    a.download = '玄微-' + name + '-' + Date.now() + '.json'
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, base: rev, data: pack() }, null, 2)], {
        type: 'application/json',
      }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  async function act(action) {
    if (action === 'download') {
      download()
      return
    }
    if (busy) {
      toast('请等待同步完成')
      return
    }
    if (action === 'import') {
      if (pending || queued) {
        toast('请先完成当前同步')
        return
      }
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = async () => {
        const file = input.files[0]
        if (!file || busy || pending || queued) return
        busy = true
        try {
          if (file.size > 8 * 1024 * 1024) throw Error()
          const copy = JSON.parse(await file.text())
          if (copy.version !== 1 || !Array.isArray(copy.data?.pages)) throw Error()
          if (
            !panelOpen() ||
            !confirm(
              '将 ' +
                copy.data.pages.length +
                ' 个页面导入 ' +
                name +
                ' 并替换账号首页？会先下载现有首页的副本。请只导入自己的文件。',
            )
          )
            return
          download()
          const r = await request('home', {
            method: 'PUT',
            body: JSON.stringify({ base: rev, change: uid(), data: normalizeHome(copy.data) }),
          })
          if (r.status === 409) {
            incoming(await r.json())
            toast('账号有更新，未执行导入')
            return
          }
          if (!r.ok) throw Error()
          location.reload()
        } catch {
          toast('导入未完成，请检查副本格式、大小和连接')
        } finally {
          busy = false
          schedule(5000)
        }
      }
      input.click()
      return
    }
    if (action === 'logout') {
      if (journalPending()) {
        toast('请先同步时辰簿')
        return
      }
      if (pending) {
        toast('有未同步的改动，请先处理再退出')
        return
      }
      try {
        const r = await request('logout', { method: 'POST' })
        if (r.ok) {
          paused = true
          location.replace('/')
          return
        }
      } catch {}
      toast('退出失败，请检查网络后重试')
      return
    }
    if (action === 'refresh') {
      void syncJournal()
      if (conflict || queued) {
        try {
          const r = await request('home')
          if (!r.ok) throw Error()
          incoming(await r.json())
        } catch {
          toast('未能刷新账号版本')
        }
      } else {
        await run()
        if (phase === 'ok') toast('已是最新版本')
      }
      return
    }
    const other = conflict || queued
    if (!other) return
    if (conflict) {
      if (
        !confirm(
          action === 'mine'
            ? '用本机首页更新账号？其他设备将收到这个版本。'
            : '用账号版本替换本机改动？确认后会自动下载本机副本。',
        )
      )
        return
      if (action === 'theirs') download()
    }
    if (action === 'mine' && pending) {
      confirmed = normalizeHome(other.data)
      rev = other.rev
      changed = other.updated
      conflict = queued = null
      saveDraft()
      await run()
    } else if (action === 'theirs') {
      if (pending) clearDraft(pending.change)
      pending = null
      closeD()
      accept(other)
      schedule(0)
    }
  }
  function start() {
    who = name
    const b = document.createElement('button')
    b.id = 'syncPill'
    b.type = 'button'
    b.hidden = true
    b.onclick = open
    document.body.append(b)
    if (pending && pending.change === account.change) {
      clearDraft(pending.change)
      pending = null
    }
    if (pending && pending.base !== account.rev) {
      conflict = account
      confirmed = null
      rev = pending.base
      phase = 'conflict'
    } else if (pending) phase = 'pending'
    render(pending?.data || account.data, true)
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sync-act]')
      if (b) void act(b.dataset.syncAct)
    })
    addEventListener('online', () => schedule(0))
    addEventListener('pageshow', (e) => {
      if (e.persisted) location.reload()
    })
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) schedule(0)
    })
    mod.addEventListener('close', () => {
      if (queued) schedule(20)
    })
    schedule(pending ? 0 : 5000)
  }
  return {
    start,
    open,
    saveDraft,
    paint,
    run,
    request,
    version: () => rev,
    ready: () => !pending && !queued && !conflict && !busy,
  }
})()

;
// Only authenticated homes start the dashboard. No provider keys in the home document.
const Modules = (() => {
  const root = document.createElement('section')
  root.hidden=true
  root.id = 'zx-panel'
  const safe = new URLSearchParams(location.search).has('safe')
  const api = '/api/modules'
  let state, selectedSite, metric='balance', range = 7, busy = false
  const pick = s=>root.querySelector(s)
  const action = (id, label, icon, style='') =>
    '<button type="button" data-cmd="'+id+'" class="'+style+'" title="'+label+'" aria-label="'+label+'">'+
    (icon?ico(icon):'')+(style.includes('solo')?'':label)+'</button>'
  async function call(path='', method='GET', data) {
    const response = await fetch(api+path, {method, headers:{'X-Session':account.stamp,'Content-Type':'application/json'},
      body: data===undefined?undefined:JSON.stringify(data), cache:'no-store', redirect:'error'})
    if(response.status===204)return
    const payload = await response.json().catch(()=>null)
    if(!response.ok)throw Error(payload?.error || (response.status===401?'登录已过期，请刷新页面':'操作失败，请检查连接或输入大小'))
    return payload
  }
  const fmt = (v, digits=6)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:digits})
  const amount = (v,u)=>u==='Credits'?fmt(v,10)+' Credits':(u==='CNY'?'¥':'$')+fmt(v)
  const size = n=>n<1048576?Math.ceil(n/1024)+' KB':fmt(n/1048576,2)+' MB'
  const day = i=>new Date(Date.parse(state.today)-i*86400000).toISOString().slice(0,10)
  const stamp = at=>new Date(at*1000+28800000).toISOString().slice(5,16).replace('T',' ')
  const last = row=>row.balance[Object.keys(row.balance).sort().at(-1)]
  const site = row=>row.provider!=='html'
  const compact=(value,unit)=>{
    const n=Number(value)
    const tiny=n!==0&&Math.abs(n)<.01
    const digits=tiny?Math.min(10,1-Math.floor(Math.log10(Math.abs(n)))):2
    const [whole,part]=fmt(value,digits).split('.')
    const prefix=unit==='CNY'?'¥':unit==='USD'?'$':''
    return '<span class="zx-num" title="'+esc(value)+' '+unit+'">'+
      (prefix?'<small>'+prefix+'</small>':'')+whole+'<span>.'+part+'</span>'+
      (unit==='Credits'?'<small> Credits</small>':'')+'</span>'
  }
  const unitName=u=>u==='CNY'?'人民币':u==='USD'?'美元':'点数'
  const idFor=r=>r.provider==='deepseek'?'Waves':last(r)?.values.Credits!=null?'Sparkles':'Layers'
  const symbol=r=>'<span class="zx-symbol">'+ico(idFor(r),19)+'</span>'
  const landscape='<svg class="zx-ranges" viewBox="0 0 150 92" aria-hidden="true">'+
    '<circle cx="113" cy="27" r="11" fill="#f7c080"/>'+
    '<path fill="currentColor" opacity=".11" d="M0 92Q46 37 67 50C91 62 121 15 150 23V92Z"/>'+
    '<path fill="currentColor" opacity=".17" d="M21 92C66 65 62 41 95 56S130 39 150 40V92Z"/>'+
    '<path fill="currentColor" opacity=".23" d="M52 92C92 75 110 48 150 65V92Z"/>'+
    '<path fill="none" stroke="currentColor" opacity=".45" d="M24 86Q52 59 86 70T150 58M71 32l5 2 4-4m2-4 4 1 3-3"/></svg>'
  function siteButton(row, selected){
    const values=Object.entries(last(row)?.values||{})
    return '<button type="button" data-mid="'+row.id+'" data-cmd="select" aria-pressed="'+selected+'" class="zx-site">'+(selected?landscape:'')+
      '<span class="zx-identity">'+symbol(row)+'<span>'+esc(row.title)+'</span>'+
      (row.error?'<i title="更新失败" aria-label="更新失败"></i>':'')+'</span>'+
      '<span class="zx-values">'+(values.map(([u,v])=>compact(v,u)).join('')||'暂无余额')+'</span></button>'
  }
  function tools(row){
    const pinned=row.pinned
    return '<div class="zx-tools">'+
      (site(row)&&!row.paused?action('refresh','刷新余额','RotateCcw','solo'):'')+
      action('pin',site(row)?(pinned?'取消优先显示':'优先显示'):(pinned?'停用自动运行':'打开此标签时自动运行'),
        site(row)?'Star':pinned?'Eye':'EyeOff','solo'+(pinned?' marked':''))+
      action('edit',site(row)?'编辑站点':'编辑模块','Pencil','solo')+'</div>'
  }
  function datesFor(row,unit){
    return Array.from({length:range},(_,i)=>{
      const date=day(range-i-1)
      const usage=row.usage[date]?.unit===unit?row.usage[date]:null
      return {date,balance:row.balance[date]?.values[unit],cost:usage?.cost,requests:usage?.requests}
    })
  }
  function trend(points,unit,key){
    const samples=points.filter(p=>p[key]!=null)
    const vals=samples.map(p=>+p[key])
    const line=key==='balance',min=line?Math.min(...vals):Math.min(0,...vals)
    const max=line?Math.max(...vals):Math.max(...vals,0),span=max-min||1
    const value=v=>key==='requests'?Number(v).toLocaleString('zh-CN')+' 次':amount(v,unit)
    const width=720,step=width/points.length
    const y=n=>max===min?69:122-(n-min)*108/span
    let stroke='',marks='',connected=false
    points.forEach((p,i)=>{
      if(p[key]==null){connected=false;return}
      const x=(i+.5)*step,h=y(+p[key])
      const hint='<title>'+p.date+' · '+value(p[key])+'</title>'
      if(line){
        stroke+=(connected?'L':'M')+x+' '+h
        marks+='<circle cx="'+x+'" cy="'+h+'" r="'+(range===7?4:2.5)+'">'+hint+'</circle>'
      }else{
        const w=Math.min(step*.56,28)
        marks+='<rect x="'+(x-w/2)+'" y="'+Math.min(h,y(0))+'" width="'+w+'" height="'+Math.max(1,Math.abs(y(0)-h))+'" rx="3">'+hint+'</rect>'
      }
      connected=true
    })
    const enter=points.map(p=>p[key]==null?'暂无记录':value(p[key]))
    const labels=points.map(p=>p.date.slice(5))
    return '<div class="zx-graph" data-key="'+key+'">'+
      '<div class="zx-axis"><span>'+value(max)+'</span><span>'+value(min)+'</span></div>'+
      '<div class="zx-scope" tabindex="0" role="slider" aria-label="按日期查看数值" aria-valuemin="1" aria-valuemax="'+range+'" aria-valuenow="'+range+'" aria-valuetext="'+labels.at(-1)+' '+enter.at(-1)+'" data-values="'+esc(JSON.stringify(enter))+'">'+
      '<svg aria-hidden="true" viewBox="0 0 720 136" preserveAspectRatio="none"><path d="M0 14H720M0 68H720M0 122H720" stroke="currentColor" opacity=".17" stroke-dasharray="4 4"/>'+
      '<path d="'+stroke+'" fill="none" stroke="currentColor" stroke-width="2.6" vector-effect="non-scaling-stroke"/>'+marks+'</svg>'+
      '<span class="zx-marker"><span></span></span><div class="zx-labels">'+
      labels.filter((d,i)=>!i||i===range-1||i===Math.floor(range/2)).map(d=>'<span>'+d+'</span>').join('')+'</div></div></div>'
  }
  function inspectChart(el,index){
    index=Math.max(0,Math.min(range-1,index))
    const msg=day(range-1-index).slice(5)+'　'+JSON.parse(el.dataset.values)[index]
    el.setAttribute('aria-valuenow',index+1)
    el.setAttribute('aria-valuetext',msg)
    const mark=el.querySelector('.zx-marker')
    mark.firstChild.textContent=msg
    mark.style.left=(index+.5)/range*100+'%'
    mark.classList.toggle('right',index>=range/2)
  }
  const metrics={balance:'余额',cost:'费用',requests:'请求'}
  function history(points,u){
    const options=Object.keys(metrics).filter(k=>points.filter(p=>p[k]!=null).length>1)
    if(!options.length){
      const initial=points.find(p=>p.balance!=null)
      const first=initial?.date===state.today
      return '<div class="zx-sparse">'+ico('CalendarCheck2',20)+'<div><b>'+(first?'已记录今日余额':initial?'本期有一笔余额记录':'本期暂无余额记录')+'</b>'+
        '<span>'+(initial?initial.date+(first?' · 明日采集后可查看对比':' · 再次采集后可查看走势'):'上方保留最近一次查询结果')+'</span></div></div>'
    }
    const key=options.includes(metric)?metric:options[0]
    const n=points.filter(r=>r[key]!=null).length
    return '<div class="zx-history"><div class="zx-line"><strong>'+metrics[key]+'趋势 <small>'+n+' 天有记录</small></strong>'+
      (options.length>1?'<div class="zx-seg">'+options.map(k=>action('chart-'+k,metrics[k],null,k===key?'selected':'')).join('')+'</div>':'')+
      '</div>'+trend(points,u,key)+'</div>'
  }
  function table(rows,u,usage){
    const raw=v=>v==null?'—':esc(v)
    return '<div class="zx-table"><table><thead><tr><th>日期</th><th>余额</th>'+(usage?'<th>费用</th><th>请求</th>':'')+
      '</tr></thead><tbody>'+rows.map(p=>'<tr><td>'+p.date.slice(5)+'</td><td>'+raw(p.balance)+'</td>'+
      (usage?'<td>'+raw(p.cost)+'</td><td>'+raw(p.requests)+'</td>':'')+'</tr>').join('')+'</tbody></table></div>'
  }
  function detail(row,u){
    const points=datesFor(row,u)
    const daily=points.filter(p=>p.balance!=null||p.cost!=null).reverse()
    const today=points.at(-1),known=points.filter(p=>p.cost!=null)
    const period=row.usage[state.today]?.unit===u?row.usage[state.today].windows?.[range]:null
    const sum=k=>known.reduce((sum,p)=>sum+Number(p[k]),0)
    const requests=n=>n==null?'—':Number(n).toLocaleString('zh-CN')
    const money=n=>n==null?'—':compact(n,u)
    const stat=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>'
    const label=period||known.length===range?'近 '+range+' 天':'已记录 '+known.length+' 天'
    const props=known.length?'<div class="zx-stats">'+stat('今日费用',money(today.cost))+stat('今日请求',requests(today.requests))+
      stat(label+'费用',money(period?.cost??sum('cost')))+stat(label+'请求',requests(period?.requests??sum('requests')))+'</div>':''
    const yesterday=points.at(-2).balance
    const delta=today.balance!=null&&yesterday!=null?Number(today.balance)-Number(yesterday):null
    return '<section class="zx-unit"><div class="zx-meta"><span>'+unitName(u)+'余额 <b>'+esc(last(row).values[u])+' '+u+'</b></span>'+
      (delta!=null?'<span>较昨日 '+(delta>0?'+':'')+fmt(delta,8)+'</span>':'')+'</div>'+props+history(points,u)+
      (period&&known.length<range?'<p class="zx-hint">近 '+range+' 天合计由站点提供，明细仅含开始采集后的记录。</p>':'')+
      (daily.length?'<details><summary>每日明细 · '+u+' <small>'+daily.length+' 天</small>'+ico('ChevronDown',16)+'</summary>'+table(daily,u,known.length)+'</details>':'')+'</section>'
  }
  function report(row){
    const latest=last(row)
    return '<article class="zx-report" data-mid="'+row.id+'"><div class="zx-report-top">'+
      '<div class="zx-report-name"><strong>'+esc(row.title)+'</strong><span>'+(latest?stamp(latest.at)+' 更新':'等待采集')+'</span></div>'+
      '<div class="zx-seg">'+[7,30,90].map(n=>action('range'+n,n+' 天',null,range===n?'selected':'')).join('')+'</div>'+tools(row)+'</div>'+
      (row.error?'<p class="zx-warning">'+esc(row.error)+' · '+stamp(row.attempted)+'</p>':'')+
      (latest?Object.keys(latest.values).map(u=>detail(row,u)).join(''):'<p class="zx-hint">暂无成功的余额记录，请检查站点和密钥。</p>')+'</article>'
  }
  // The frame has an opaque origin. Its port only supports operations against this id.
  async function mount(host,row,preview){
    if(safe && preview===undefined){host.textContent='安全模式 · 已停用脚本';return}
    const source=preview===undefined?await call('/'+row.id):null
    if(source&&source.rev!==row.rev)throw Error('模块已更新，请刷新页面')
    const html=preview??source.html
    if(!host.isConnected)return
    const frame=document.createElement('iframe')
    frame.sandbox='allow-scripts'
    frame.title=row.title
    frame.referrerPolicy='no-referrer'
    frame.height=row.height
    frame.src='/_zx/module-frame'
    const {port1,port2}=new MessageChannel()
    const local=new Map()
    let pending=0, loaded=false
    port1.onmessage=async ({data})=>{
      if(!frame.isConnected){port1.close();return}
      if(!data||!Number.isSafeInteger(data.id))return
      const {id,op,key,value}=data
      if(++pending>10){pending--;port1.postMessage({id,error:'请降低读写频率'});return}
      try{
        let result
        if(preview!==undefined){
          if(op==='set')local.set(key,value)
          if(op==='delete')local.delete(key)
          result=op==='keys'?[...local.keys()]:op==='get'?local.get(key)??null:true
        }else result=(await call('/'+row.id+'/data','POST',{op,key,value})).result
        port1.postMessage({id,result})
      }catch(e){port1.postMessage({id,error:e.message})}
      finally{pending--}
    }
    frame.onload=()=>{
      if(!loaded){loaded=true;frame.contentWindow.postMessage(html,'*',[port2])}
    }
    host.replaceChildren(frame)
  }
  const title='中转站余额监控'
  const draft='@new-html'
  const widgetId=id=>'@html:'+id
  let widgets=[], navigationRev=0, active=null, previous, template
  // Alias an existing tab without renaming or saving its notes.
  function page(){
    if(db.monitorHidden===true)return null
    const match=name=>db.pages.find(p=>p.id!=='home'&&p.id!=='notes'&&p.name.trim()===name)
    return (match(title)||match('自定义'))?.id||'@dashboard'
  }
  const virtual=id=>id===draft||id==='@dashboard'&&!!page()||widgets.some(w=>widgetId(w.id)===id)
  function tabs(){
    const entries=[]
    if(page())entries.push(btn('dashboard',title,'',pageId===page()?'selected':''))
    for(const row of widgets){
      const id=widgetId(row.id)
      entries.push(btn('widget',row.title,'CodeXml',pageId===id?'selected':'',id))
    }
    if(pageId===draft)entries.push(btn('widget','新建 HTML','CodeXml','selected',draft))
    return entries
  }
  function updateTabs(rows){
    navigationRev++
    const next=rows.map(({id,title})=>({id,title}))
    if(JSON.stringify(widgets)===JSON.stringify(next))return
    widgets=next
    $('#bar .tabs').innerHTML=Todos.tabs()
    centerTab()
  }
  async function navigation(){
    const rev=++navigationRev
    try{
      const rows=await call('/navigation')
      if(rev===navigationRev)updateTabs(rows)
    }catch{
      if(rev===navigationRev)toast('HTML 标签读取失败，请刷新页面重试')
    }
  }
  function newWidget(preset){
    if(pageId!==draft)previous=pageId
    template=preset
    if(pageId===draft)active=null
    goPage(draft)
  }
  const content=[
    {id:'page',name:'普通页面',icon:'NotebookTabs',description:'整理链接、笔记和空间',open:()=>pageEdit(true)},
    {id:'html',name:'自定义 HTML',icon:'CodeXml',description:'粘贴代码或导入本地 HTML 文件',open:()=>newWidget(null),render:widgetView}
  ]
  const plugins=[
    {id:'monitor',name:title,icon:'ChartNoAxesCombined',description:'查看余额、用量和历史趋势',open:()=>{
      if(!page()){delete db.monitorHidden;save()}
      goPage(page())
    },render:overview},
    {id:'water',name:'喝水记录',icon:'Coffee',description:'按天记录杯数，可修改源码',open:()=>newWidget({title:'喝水记录',html:sample,height:150})}
  ]
  const registry=new Map([...content,...plugins].map(entry=>[entry.id,entry]))
  function add(){
    const choice=p=>'<button type="button" data-act="plugin" data-v="'+p.id+'">'+ico(p.icon,21)+
      '<span><strong>'+p.name+'</strong><small>'+p.description+'</small></span>'+
      (p.id==='monitor'?'<em>'+(page()?'打开':'添加')+'</em>':'')+ico('ChevronRight',16)+'</button>'
    show('添加内容','<div class="zx-choices">'+content.map(choice).join('')+
      '<h3>插件</h3>'+plugins.map(choice).join('')+'</div>')
  }
  function open(id){
    closeD()
    registry.get(id)?.open()
  }
  function shell(name,html,tools='',sheet=false,hint=''){
    if(root.hidden)return
    root.setAttribute('aria-label',name)
    root.classList.toggle('zx-form-view',sheet)
    root.innerHTML='<div class="zx-line zx-top"><div><h2>'+esc(name)+'</h2>'+
      (hint?'<p class="zx-hint">'+hint+'</p>':'')+'</div><div class="zx-tools">'+tools+
      (sheet&&!tools?action('back','返回','ArrowLeft'):'')+'</div></div><p role="alert" class="zx-warning"></p>'+html
  }
  function renderSite(){
    const sites=state.items.filter(site).sort((a,b)=>b.pinned-a.pinned)
    const current=sites.find(r=>r.id===selectedSite)||sites[0]
    if(!current)return
    selectedSite=current.id
    pick('.zx-sites').innerHTML=sites.map(row=>siteButton(row,row===current)).join('')
    pick('.zx-insight').innerHTML=report(current)
  }
  function footer(monitor=false){
    return '<div class="zx-line zx-base"><span>'+ico('Database',15)+' 共享空间　'+size(state.used)+' / '+state.mb+' MB</span>'+
      '<div class="zx-tools">'+(account.admin?action('quotas','配额管理','SlidersHorizontal'):'')+
      (monitor?action('hide','隐藏插件','EyeOff'):'')+'</div></div>'
  }
  function overview(){
    shell(title,(state.items.some(site)?'<div class="zx-sites" aria-label="选择站点"></div><div class="zx-insight"></div>':
      '<div class="zx-empty">'+ico('ChartNoAxesCombined',32)+'<h3>还没有接入站点</h3>点击「添加站点」，选择服务商并填写 API Key。</div>')+
      footer(true),action('add','添加站点','Plus','selected'),false,'北京时间 · 每小时自动采集')
    renderSite()
  }
  function widgetView(){
    const row=state.items.find(r=>!site(r)&&widgetId(r.id)===pageId)
    if(!row){goPage(db.pages[0].id);toast('该模块已删除');return}
    shell(row.title,'<div class="zx-widget-box"><div class="zx-widget">'+
      (row.pinned?'':action('run','运行模块','Play'))+'</div></div>'+footer(),tools(row))
    if(row.pinned){
      const host=pick('.zx-widget')
      mount(host,row).catch(e=>host.textContent=e.message)
    }
  }
  function back(){
    if(pageId===draft)goPage(Todos.destination(previous))
    else registry.get(pageId===page()?'monitor':'html').render()
  }
  async function reload(){
    const view=active
    if(view===draft)return editor(null,true)
    const next=await call(view===page()?'':'?view=html')
    if(view!==active)return
    state=next
    updateTabs(next.items.filter(r=>!site(r)))
    back()
  }
  function present(){
    if(window!==window.top)return
    const view=pageId===page()||virtual(pageId)?pageId:null
    if(active===view)return
    active=view
    state=null
    root.hidden=!view
    root.replaceChildren()
    if(!view)return
    if(!root.isConnected)$('#content').before(root)
    shell(view===page()?title:'HTML 模块','<div class="zx-loading">正在读取…</div>')
    work(reload)
  }
  const sample=`<style>
button{background:#106954;color:white;border:0;padding:9px 18px;border-radius:20px}
b{font:36px Georgia;margin-right:20px}
</style>
<p>今天喝了几杯水？</p>
<b id="count">0</b><button id="more">再喝一杯</button>
<script>
(async()=>{
  const day = new Date().toLocaleDateString()
  const el = document.querySelector('#count')
  el.textContent = await zx.get(day) || 0
  document.querySelector('#more').onclick = async () => {
    const n = Number(el.textContent) + 1
    await zx.set(day,n)
    el.textContent = n
  }
})()
</script>`
  async function editor(row,html=row?.provider==='html'){
    const editing=!!row,view=active
    const source=editing&&html?await call('/'+row.id):null
    if(view!==active)return
    if(source&&source.rev!==row.rev)throw Error('模块已更新，请刷新页面')
    const options={...state?.providers}
    if(row&&!html&&!options[row.provider])options[row.provider]='已下线'
    const provider=html?'html':row?.provider||Object.keys(options)[0]
    const label=row?.title??(html?template?.title:options[provider])
    const fields=html?
      '<section id="zx-source"><label>模块代码<textarea spellcheck="false" required name="source" maxlength="256000" placeholder="在这里粘贴 HTML">'+esc(source?.html??template?.html)+'</textarea></label>'+
      '<div class="zx-line">'+action('import','导入 HTML','Upload')+'<input hidden type="file" accept=".html,.htm,text/html">'+action('preview','预览','Play')+'</div>'+
      '<p class="zx-hint">支持 HTML、CSS 和内联 JS。沙箱限制联网，请勿放入密钥。只运行信任的代码。预览数据不会保存。</p>'+
      '<details><summary>模块存储接口</summary><p class="zx-hint">独立的异步 JSON 存储 · zx.get(key)、zx.set(key, value)、zx.delete(key)、zx.keys()</p></details></section>'+
      '<div id="zx-preview" hidden></div><label>高度（像素）<input name="height" type="number" required min="100" max="800" value="'+(row?.height??template?.height??300)+'"></label>':
      '<section id="zx-key"><label>API Key<input name="token" type="password" maxlength="512" autocomplete="new-password" '+(editing?'':'required')+' placeholder="'+(editing?'留空保留现有密钥':'仅发送给所选站点')+'"></label>'+
      '<p class="zx-hint">密钥在服务器加密保存。更换同一账号的密钥会保留历史，切换账号请添加新站点。</p></section>'
    shell((editing?'编辑':'添加')+(html?' HTML 模块':'站点'),'<form autocomplete="off">'+
      (html?'':'<label>服务商<select name="provider" '+(editing?'disabled':'')+'>'+
        Object.entries(options).map(([id,name])=>'<option value="'+esc(id)+'" '+(id===provider?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>')+
      '<label>名称<input name="label" required maxlength="64" placeholder="标签页名称" value="'+esc(label)+'"></label>'+fields+
      '<label class="zx-check"><input type="checkbox" name="pin" '+(!editing||row.pinned?'checked':'')+'>'+(html?'打开此标签时自动运行':'优先显示')+'</label>'+
      '<div class="zx-line">'+(editing?action('delete',html?'删除模块':'删除站点','Trash2','danger'):'<span></span>')+
      '<div class="zx-tools">'+action('back','取消')+'<button class="selected">保存</button></div></div></form>','',true)
    const form=pick('form'), f=form.elements
    if(html){
      const input=pick('input[type=file]')
      pick('[data-cmd=import]').onclick=()=>input.click()
      input.onchange=async()=>{
        const file=input.files[0]
        if(!file)return
        input.value=''
        try{
          if(file.size>1024000)throw Error('文件过大')
          const code=await file.text()
          if(code.length>256000)throw Error('代码最多 256000 个字符')
          if(!form.isConnected||f.source.value&&!confirm('用文件内容替换当前代码？'))return
          f.source.value=code
          if(!f.label.value)f.label.value=file.name.replace(/\.html?$/i,'').slice(0,64)
        }catch(e){toast(e.message)}
      }
      pick('[data-cmd=preview]').onclick=()=>{
        const host=pick('#zx-preview')
        host.hidden=false
        mount(host,{title:'临时预览',height:Math.max(100,Math.min(800,+f.height.value))},f.source.value)
        host.scrollIntoView({block:'nearest'})
      }
    }else f.provider.onchange=()=>{
      f.label.value=options[f.provider.value]
      f.token.value=''
    }
    if(editing)pick('[data-cmd=delete]').onclick=()=>{
      if(confirm('删除「'+row.title+'」和全部历史数据？此操作无法撤销。'))
        work(async()=>{
          await call('/'+row.id,'DELETE',{rev:row.rev})
          if(html)updateTabs(widgets.filter(w=>w.id!==row.id))
          if(view!==active)return
          if(html)goPage(db.pages.find(p=>p.id==='notes')?.id||db.pages[0].id)
          else await reload()
        })
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const payload={title:f.label.value.trim(),provider:html?'html':f.provider.value,pinned:f.pin.checked,rev:row?.rev}
      if(html)Object.assign(payload,{html:f.source.value,height:+f.height.value})
      else payload.token=f.token.value.trim()
      work(async()=>{
        const saved=await call(editing?'/'+row.id:'',editing?'PATCH':'POST',payload)
        if(html){
          const tab={id:saved.id,title:payload.title}
          updateTabs(editing?widgets.map(w=>w.id===tab.id?tab:w):[...widgets,tab])
        }else{
          selectedSite=saved.id
          f.token.value=''
        }
        if(view!==active)return
        if(html&&!editing)goPage(widgetId(saved.id))
        else await reload()
      })
    }
  }
  async function quotas(){
    const rows=await call('/admin/quotas')
    if(root.hidden||!state)return
    shell('配额管理','<p class="zx-hint">每人默认 50 MB。调低配额保留已有数据，0 MB 表示禁止新增。</p>'+
      rows.map(r=>'<form class="zx-quota" data-uid="'+r.uid+'"><strong>'+esc(r.name)+'</strong><span>'+size(r.used)+'</span><input type="number" required min="0" max="10240" aria-label="配额 MB" value="'+r.mb+'"> MB<button class="selected">保存</button></form>').join(''),action('back','返回'),true)
    for(const form of root.querySelectorAll('form'))form.onsubmit=e=>{
      e.preventDefault()
      work(async()=>{
        await call('/admin/quotas','POST',{uid:+form.dataset.uid,mb:+form.querySelector('input').value})
        const next=await call(pageId===page()?'':'?view=html')
        if(!form.isConnected)return
        state=next
        form.querySelector('button').textContent='已保存'
        form.oninput=()=>form.querySelector('button').textContent='保存'
      })
    }
  }
  async function work(fn){
    if(busy)return
    busy=true
    const view=active
    root.setAttribute('aria-busy','true')
    try{await fn()}catch(e){
      if(root.hidden||active!==view)return
      if(!state&&active!==draft)shell(view===page()?title:'HTML 模块',action('retry','重新读取','RotateCcw'))
      pick('[role=alert]').textContent=e.message
      pick('[role=alert]').scrollIntoView({block:'nearest'})
    }finally{
      busy=false
      root.removeAttribute('aria-busy')
      if(!root.hidden&&pick('.zx-loading')&&!state)work(reload)
    }
  }
  function start(){
    if(window!==window.top)return
    root.addEventListener('keydown',e=>{
      e.stopPropagation()
      if(e.key==='Escape'&&root.classList.contains('zx-form-view')&&!busy)back()
      if(e.target.matches('.zx-scope')&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault()
        inspectChart(e.target,Number(e.target.getAttribute('aria-valuenow'))+(e.key==='ArrowLeft'?-2:0))
      }
    })
    const pointAt=e=>{
      const el=e.target.closest('.zx-scope')
      if(!el)return
      const rect=el.getBoundingClientRect()
      inspectChart(el,Math.floor(range*(e.clientX-rect.left)/rect.width))
    }
    root.addEventListener('pointermove',pointAt)
    root.addEventListener('pointerdown',pointAt)
    root.onclick=e=>{
      const target=e.target.closest('[data-cmd]')
      const cmd=target?.dataset.cmd
      if(!cmd||['delete','preview','import'].includes(cmd))return
      work(async()=>{
        if(cmd==='retry')return reload()
        if(cmd==='back')return back()
        if(cmd==='quotas')return quotas()
        if(cmd==='add')return editor()
        if(cmd==='hide'){
          if(confirm('从导航隐藏余额监控？站点和历史会保留，定时采集继续。可通过「+」重新添加。')){
            db.monitorHidden=true
            save()
            goPage(db.pages.find(p=>p.id==='notes')?.id||db.pages[0].id)
          }
          return
        }
        if(cmd.startsWith('range')||cmd.startsWith('chart-')||cmd==='select'){
          if(cmd==='select'){selectedSite=target.dataset.mid;metric='balance'}
          else if(cmd.startsWith('range'))range=+cmd.slice(5)
          else metric=cmd.slice(6)
          renderSite()
          const selector=cmd==='select'?'[aria-pressed=true]':'[data-cmd="'+cmd+'"]'
          pick(selector)?.focus({preventScroll:true})
          return
        }
        const item=target.closest('[data-mid]')
        const row=state.items.find(r=>item?r.id===item.dataset.mid:widgetId(r.id)===pageId)
        if(!row)return
        if(cmd==='edit')return editor(row)
        if(cmd==='run')return mount(pick('.zx-widget'),row)
        const view=active
        if(cmd==='pin')await call('/'+row.id,'PATCH',{rev:row.rev,pinned:!row.pinned})
        if(cmd==='refresh'){
          try{await call('/'+row.id+'/refresh','POST',{})}
          catch(e){if(view===active)await reload();throw e}
        }
        if(view===active)await reload()
      })
    }
    navigation()
    const jump=()=>{if(location.hash==='#dashboard'&&page())goPage(page())}
    window.addEventListener('hashchange',jump)
    jump()
    setInterval(()=>{
      if(!document.hidden&&!root.hidden&&!busy&&pick('.zx-sites')&&!root.contains(document.activeElement)&&!pick('details[open]')){
        work(async()=>{
          const next=await call()
          if(root.hidden||!pick('.zx-sites'))return
          updateTabs(next.items.filter(r=>!site(r)))
          state=next
          if(!next.items.some(site))overview()
          else renderSite()
        })
      }
    },300000)
  }
  return {start,page,present,add,open,tabs,virtual,title}
})()

;
// Keep the editor and private notebook out of the cover's startup path.
const NoteEntry=(()=>{
  const host=document.createElement('section')
  host.id='nb'
  host.hidden=true
  let loading,book,legacy=false,target=''
  function load(){
    if(loading)return
    host.innerHTML='<p class="nb-wait">正在打开随手记…</p>'
    const script=document.createElement('script')
    script.src='/_zx/book-db981d9b2ea696c5.js'
    script.nonce=$('#zx-app').nonce
    loading=true
    script.onload=()=>{
      book=window.createNotebook(host,()=>{
        legacy=true
        panel()
      })
      if(!host.hidden)book.enter(target)
    }
    script.onerror=()=>{
      loading=false
      host.innerHTML='<button type="button" class="nb-wait">加载失败，点击重试</button>'
      host.firstChild.onclick=load
    }
    document.head.append(script)
  }
  function present(){
    if(window!==window.top)return false
    if(pageId!=='notes')legacy=false
    const active=pageId==='notes'&&!legacy
    if(active){
      if(!host.isConnected)$('#content').before(host)
      if(host.hidden){
        host.hidden=false
        if(book)book.enter(target)
        else load()
      }
    }else if(!host.hidden){
      host.hidden=true
      target=''
      book?.leave()
    }
    $('#content').querySelectorAll('.nb-return').forEach(b=>b.remove())
    if(legacy){
      const b=document.createElement('button')
      b.type='button'
      b.className='nb-return'
      b.textContent='← 返回 Markdown 随手记'
      b.onclick=()=>{legacy=false;goPage('notes')}
      $('#content').prepend(b)
    }
    return active
  }
  function start(){
    const jump=()=>{
      if(!db.pages.some(p=>p.id==='notes'))return
      const m=/^#(?:notes|note-([\w-]{1,72}))$/.exec(location.hash)
      if(!m)return
      legacy=false
      target=m[1]||''
      if(!host.hidden)book?.enter(target)
      goPage('notes')
    }
    addEventListener('hashchange',jump)
    jump()
  }
  function find(query){
    legacy=false
    if(!host.hidden&&book?.search(query)){goPage('notes');return}
    target={query}
    goPage('notes')
  }
  return {start,present,find,search:str=>!host.hidden&&book?.search(str)}
})()

;// Original canvas landscape. Paint once per palette, then sample it through the lens.
function landscape(canvas,night=false,scene=0){
 const W=1500,H=850,c=canvas.getContext('2d')
 canvas.width=W;canvas.height=H
 let seed=187+scene*503
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const line=(x,y,a,b,ink,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
 const grad=(y0,y1,...colors)=>{const g=c.createLinearGradient(0,y0,0,y1);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const disc=(x,y,r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const glint=(x,y,r,center)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,center);g.addColorStop(1,'rgba(255,233,169,0)');disc(x,y,r,g)}
 c.fillStyle=night?grad(0,655,'#132c3a','#2d5865','#9cbab0'):grad(0,635,'#aed4cb','#e1e8cf','#fae6b6')
 c.fillRect(0,0,W,H)
 const sunX=1090+scene*26,sunY=205+scene*14
 if(!night)glint(sunX,sunY,670,'#ffe3a5')
 else for(let i=0;i<135;i++)disc(rand()*W,rand()*400,.3+rand()*1.9,'#fbf8e490')
 glint(sunX,sunY,198,night?'#f4f6f47a':'#fffabbaa')
 disc(sunX,sunY,night?61:82,night?'#fff9d8':grad(sunY-82,sunY+82,'#fffacc','#ffda8d','#ffb271'))
 for(let i=0;i<215;i++){
  const x=rand()*W,y=rand()*340
  line(x,y,x+rand()*310,y-.8,'#fffbe61c',rand()*2)
 }
 // Smooth, offset strata with fine irregular ridges and parallel relief lines.
 const profiles=[
 [366,341,367,388,373,350,368,353,310,318,275,311,263,300,239,200],
 [340,389,421,420,435,407,432,390,371,400,348,316,340,304,297,280],
 [394,408,446,424,454,481,451,423,453,399,423,383,350,395,382,320],
 [404,450,484,509,480,508,490,466,493,464,412,431,397,381,320,289],
 [451,469,516,479,498,531,550,537,520,492,507,461,442,463,431,379],
 [513,531,550,563,570,579,592,571,576,551,501,514,493,457,450,435],
 [486,517,542,583,595,612,647,678,685,704,723,713,720,716,710,691],
 [718,748,765,729,714,693,658,654,609,622,591,573,560,514,487,437],
 [546,570,623,657,641,671,692,713,756,781,804,818,815,827,855,860],
 [935,900,863,816,832,834,805,754,729,690,695,658,621,587,559,505]]
 const day=['#9db9a5','#87b29f','#67a296','#4e9084','#328279','#186960','#0a514e','#176257','#083f3a','#083e39']
 const dark=['#4b797f','#38686c','#345864','#295464','#1e4e56','#12404d','#10353b','#063638','#0b292e','#052427']
 function ridge(k){
  let p=profiles[k],q=rand()*20
  return x=>{
   let i=Math.max(0,Math.min(14,Math.floor(x/100))),t=x/100-i
   let a=p[i],b=p[i+1],m=(b-(p[i-1]??a))/2,n=((p[i+2]??b)-a)/2
   return a+t*(m+t*(3*(b-a)-2*m-n+t*(2*(a-b)+m+n))) +Math.sin(x*.026+q)*5+Math.sin(x*.058+k)*2.5+Math.sin(x*.12+q)*1.3+Math.cos(x*.29)*.8+Math.sin(x*.74+k)*.6
  }
 }
 function pine(x,y,h,color){
  c.fillStyle=color
  line(x,y+2,x,y-h,color,h*.024)
  for(let j=1;j<=11;j++){
   const at=y-h+j*h*.073,w=h*(.02+j*.012)*(.65+rand()*.52)
   for(let side of [-1,1]){
    c.beginPath();c.moveTo(x,at-h*.09)
    c.lineTo(x+w*side,at+h*.06);c.lineTo(x+side*w*.73,at+h*.048)
    c.lineTo(x+w*side*1.1,at+h*.086);c.lineTo(x,at+h*.042);c.fill()
   }
  }
 }
 const hills=(k)=>{
  const top=ridge(k),ink=(night?dark:day)[k]
  let low=k<6?664:960
  c.beginPath();c.moveTo(0,H)
  for(let x=0;x<=W;x++)c.lineTo(x,top(x))
  c.lineTo(W,H);c.closePath()
  c.fillStyle=grad(Math.min(...profiles[k]),low,ink,k<6?(night?'#819f9e':'#d3dfbf'):(night?'#05191e':'#032926'));c.fill()
  c.save();c.clip()
  for(let h=1;h<240;h+=4.5){
   c.beginPath()
   for(let x=0;x<=W;x+=4)c.lineTo(x,top(x)+h*(1+Math.sin(.007*x+k)*.18))
   c.strokeStyle=k<6?'#edffed1a':'#c4f1b014';c.lineWidth=.94;c.stroke()
  }
  c.restore()
  if(k>2){
   for(let i=0;i<430;i++){
    const x=rand()*W
    if(k===6&&x>455||k===7&&x<925||k===8&&x>650||k===9&&x<935)continue
    pine(x,top(x)+3,(rand()**2+.22)*(k>6?45:k>4?24:12),ink)
   }
  }
  if(k===9){for(const [x,h] of [[1472,245],[1392,148],[1433,112],[1340,132],[1296,90],[1204,85],[1180,44]])pine(x,top(x)+10,h,ink)}
 }
 for(let i=0;i<6;i++)hills(i)
 c.fillStyle=night?grad(586,734,'#859b9b','#245766'):grad(586,730,'#ece9c5','#94c8b6','#33817b');c.fillRect(0,586,W,264)
 for(let i=0;i<1150;i++){
  let x=rand()*W,y=586+rand()**1.8*164
  line(x,y,x+rand()*63,y,i%3?'#34655938':'#fff7c997',rand()*2)
 }
 for(let i=6;i<10;i++)hills(i)
 // A single skiff and its reflected ripples.
 c.save();c.translate(788,634);c.fillStyle='#133f38';c.beginPath();c.moveTo(-36,-5);c.quadraticCurveTo(-4,1,37,-5);c.lineTo(25,3);c.lineTo(-20,3);c.fill()
 line(8,0,8,-52,'#143d39',1.8);c.fillStyle='#fff1c8';c.beginPath();c.moveTo(5,-52);c.quadraticCurveTo(-12,-36,-16,-9);c.lineTo(5,-12);c.fill();c.restore()
 for(let i=0;i<6;i++)line(761+rand()*20,639+i*3,813-rand()*20,639+i*3,'#133f3873')
 for(let [x,y,s] of [[818,229,1],[862,204,.82],[894,222,.52],[796,257,.55],[758,242,.52]]){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#153d39'
  c.beginPath();c.moveTo(-20,-9);c.quadraticCurveTo(-9,-9,0,-1);c.quadraticCurveTo(7,-13,21,-15);c.quadraticCurveTo(6,-8,1,4);c.quadraticCurveTo(-5,-4,-20,-9);c.fill();c.restore()
 }
 const raster=c.getImageData(0,0,W,H),a=raster.data
 for(let i=0;i<a.length;i+=4){let v=(rand()+rand()-1)*19;for(let j=0;j<3;j++)a[i+j]+=v}
 c.putImageData(raster,0,0)
}

const Study=(()=>{
 const logos={"ChatGPT":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z\"/>\u003c/svg>","Claude":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/>\u003c/svg>","Gemini":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81\"/>\u003c/svg>","GitHub":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/>\u003c/svg>","Obsidian":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"M19.355 18.538a68.967 68.959 0 0 0 1.858-2.954.81.81 0 0 0-.062-.9c-.516-.685-1.504-2.075-2.042-3.362-.553-1.321-.636-3.375-.64-4.377a1.707 1.707 0 0 0-.358-1.05l-3.198-4.064a3.744 3.744 0 0 1-.076.543c-.106.503-.307 1.004-.536 1.5-.134.29-.29.6-.446.914l-.31.626c-.516 1.068-.997 2.227-1.132 3.59-.124 1.26.046 2.73.815 4.481.128.011.257.025.386.044a6.363 6.363 0 0 1 3.326 1.505c.916.79 1.744 1.922 2.415 3.5zM8.199 22.569c.073.012.146.02.22.02.78.024 2.095.092 3.16.29.87.16 2.593.64 4.01 1.055 1.083.316 2.198-.548 2.355-1.664.114-.814.33-1.735.725-2.58l-.01.005c-.67-1.87-1.522-3.078-2.416-3.849a5.295 5.295 0 0 0-2.778-1.257c-1.54-.216-2.952.19-3.84.45.532 2.218.368 4.829-1.425 7.531zM5.533 9.938c-.023.1-.056.197-.098.29L2.82 16.059a1.602 1.602 0 0 0 .313 1.772l4.116 4.24c2.103-3.101 1.796-6.02.836-8.3-.728-1.73-1.832-3.081-2.55-3.831zM9.32 14.01c.615-.183 1.606-.465 2.745-.534-.683-1.725-.848-3.233-.716-4.577.154-1.552.7-2.847 1.235-3.95.113-.235.223-.454.328-.664.149-.297.288-.577.419-.86.217-.47.379-.885.46-1.27.08-.38.08-.72-.014-1.043-.095-.325-.297-.675-.68-1.06a1.6 1.6 0 0 0-1.475.36l-4.95 4.452a1.602 1.602 0 0 0-.513.952l-.427 2.83c.672.59 2.328 2.316 3.335 4.711.09.21.175.43.253.653z\"/>\u003c/svg>","Notion":"\u003csvg aria-hidden=\"true\" fill=\"currentColor\" role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\">\u003cpath d=\"M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z\"/>\u003c/svg>","Figma":"\u003csvg viewBox=\"0 0 32 42\">\u003cpath fill=\"#f45134\" d=\"M16 0H9a7 7 0 0 0 0 14h7Z\"/>\u003cpath fill=\"#ff8475\" d=\"M16 0h7a7 7 0 0 1 0 14h-7Z\"/>\u003cpath fill=\"#a65aff\" d=\"M16 14H9a7 7 0 0 0 0 14h7Z\"/>\u003ccircle fill=\"#16bdef\" cx=\"23\" cy=\"21\" r=\"7\"/>\u003cpath fill=\"#15d49b\" d=\"M16 28H9a7 7 0 1 0 7 7Z\"/>\u003c/svg>"}
 const node=$('#study'),heroBox=$('#hero'),back=$('#backStudy'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const find=s=>node.querySelector(s)
 const str=k=>db?.study?.[k]
 function update(patch){
  db.study={...db.study,...patch}
  save()
 }
 const choice=(k,d)=>str(k)??d
 const lights=()=>document.body.classList.contains('evening')
 const live=()=>document.body.classList.contains('floatStudy')
 const ease='cubic-bezier(.2,.84,.24,1.08)'
 let loaded=false,season=null,art='ink',key='',taskKey='',lastDay='',favKey='',lastPercent=0,spin,dragging
 let muted=false
 const animate=(el,frames,ms=430,e=ease)=>{if(!reduced.matches&&!muted)el.animate(frames,{duration:ms,easing:e})}
 function longCover(){return live()&&heroBox.offsetHeight>innerHeight+25}
 function mode(on){
  const update=()=>{
   document.body.classList.toggle('floatStudy',on)
   node.hidden=!on
   $('#view').inert=on;$('#mast').inert=on
   back.hidden=on
   if(on){draw();requestAnimationFrame(()=>{lens.position();moveNav(find('.floatNav button'))})}
   else{hero();if(season!=null&&db.theme===2){previewIndex=season;sceneLabels(currentSolar())}}
   scrollTo({top:0,behavior:'instant'})
  }
  if(!muted&&!reduced.matches&&document.startViewTransition){
   const dest=on?node:$('#view'),src=on?$('#view'):node
   src.style.viewTransitionName='seasonal'
   document.startViewTransition(()=>{src.style.viewTransitionName='';update();dest.style.viewTransitionName='seasonal'}).finished.finally(()=>dest.style.viewTransitionName='')
  }else update()
 }
 function roll(el,value){
  const txt=String(value)
  if(el.dataset.text===txt)return
  const old=el.dataset.text||''
  el.dataset.text=txt
  const fr=document.createDocumentFragment()
  ;[...txt].forEach((n,i)=>{
   const d=document.createElement('span')
   d.className=n===':'?'colon':'digit'
   d.textContent=n;fr.append(d)
   if(n!==old[i]&&n!==':')animate(d,[{opacity:0,transform:'translateY(65%)'},{opacity:1,transform:'translateY(0)'}],old?340:620)
  })
  el.replaceChildren(fr)
 }
 const lens=(()=>{
  let pos={x:.748,y:.54},capture=null,paint,drawId,suppress=false
  function position(){
   const btn=find('.bubble'),surface=find('.range')
   if(!btn||btn.hidden||!surface.clientWidth)return
   const w=surface.clientWidth,h=surface.clientHeight,r=btn.offsetWidth/2
   const x=Math.max(r+3,Math.min(w-r-3,pos.x*w)),y=Math.max(r+3,Math.min(h-r-3,pos.y*h))
   btn.style.left=x+'px';btn.style.top=y+'px'
   const c=btn.firstChild.getContext('2d'),size=c.canvas.width
   c.clearRect(0,0,size,size)
   const zoom=Math.max(w/surface.width,h/surface.height),X=(x-w/2)/zoom+surface.width/2,Y=(y-h/2)/zoom+surface.height/2
   for(let j=0;j<=18;j++){
    const f=1-.019*j,scale=1.28-.48*Math.pow(1-j/18,4),a=r*f/zoom/scale
    c.save();c.beginPath();c.arc(size/2,size/2,size*f/2,0,2*Math.PI);c.clip()
    c.drawImage(surface,X-a,Y-a,a*2,a*2,size*(1-f)/2,size*(1-f)/2,size*f,size*f);c.restore()
   }
  }
  function make(){
   const el=find('.bubble'),area=find('.vista')
   el.onpointerdown=e=>{
    if(e.button!==0)return
    capture={id:e.pointerId,x:e.clientX,y:e.clientY,rect:area.getBoundingClientRect(),old:pos};suppress=false
    el.setPointerCapture(e.pointerId)
   }
   el.onpointermove=e=>{
    const u=capture;if(!u||u.id!==e.pointerId)return
    const dx=e.clientX-u.x,dy=e.clientY-u.y
    if(Math.hypot(dx,dy)>4)suppress=true
    if(!suppress)return
    pos={x:Math.min(.98,Math.max(.02,u.old.x+dx/u.rect.width)),y:Math.min(.98,Math.max(.02,u.old.y+dy/u.rect.height))}
    cancelAnimationFrame(drawId);drawId=requestAnimationFrame(position)
   }
   el.onlostpointercapture=()=>{
    if(!capture)return
    capture=null
    if(!suppress)return
    position()
    const a=el.getBoundingClientRect()
    if([...area.querySelectorAll('.vistaTime,.currentSeason,.viewStepper,.expandView')].some(b=>{
     const r=b.getBoundingClientRect()
     return r.left<a.right&&a.left<r.right&&r.top<a.bottom&&a.top<r.bottom
    })){
     pos={x:.748,y:.54};position()
     const dest=el.getBoundingClientRect()
     animate(el,[{transform:'translate('+(a.x-dest.x)+'px,'+(a.y-dest.y)+'px)'},{transform:'none'}],350)
    }
   }
   el.onclick=e=>{if(suppress&&e.detail){e.stopPropagation();suppress=false}}
   el.onkeydown=e=>{
    if(e.key==='Home'){pos={x:.748,y:.54};position();e.preventDefault()}
   }
   new ResizeObserver(position).observe(area)
  }
  function paintLand(s){
   const canvas=find('.range'),stamp=[art,s.n,s.image,lights()].join('/')
   if(stamp===key)return
   key=stamp
   const draw=()=>{
    position();animate(canvas,[{opacity:.55,filter:'blur(6px)',scale:1.035},{opacity:1,filter:'blur(0)',scale:1}],560)
   }
   if(art==='ink'){
    landscape(canvas,lights(),s.n%3-1);draw()
   }else{
    const img=paint=new Image()
    paint.onload=()=>{
     if(stamp!==key||img!==paint)return
     canvas.width=paint.naturalWidth;canvas.height=paint.naturalHeight
     canvas.getContext('2d').drawImage(paint,0,0);draw()
    }
    paint.onerror=()=>{
     if(stamp!==key||img!==paint)return
     art='ink';paintLand(s);toast('当候图片暂时不可用，已显示山水')
    }
    paint.src=sceneSrc(s.image)
   }
   find('.vista').classList.toggle('realPic',art==='photo')
   find('.bubble').title=art==='ink'?'拖动透镜 · 轻点看实景':'拖动透镜 · 轻点回到青绿山水'
  }
  return {position,make,paintLand}
 })()
 function time(){
  if(!loaded||!live()||document.hidden)return
  const x=currentSolar(),v=values(x),s=sceneInfo(season??x.scene)
  roll(find('#hours'),v.time);roll(find('#secs'),v.ss)
  const txt=(sel,val)=>{let el=find(sel);if(el.textContent!==val)el.textContent=val}
  txt('#mday',v.date+'  星期'+'日一二三四五六'[new Date(x.civilDay).getUTCDay()])
  txt('#lday',v.lunar);txt('#homeCity',x.city)
  txt('#sName',s.term);txt('#sPhase',s.phen);txt('#sStep',s.stage)
  find('[data-do=live]').hidden=season==null
  txt('.hourChip',x.hour)
  find('#hourPeek').innerHTML='<strong>'+esc(x.city)+' · '+x.hour+'</strong><p>真太阳时　'+x.solarTime+'</p><small>经度修正 '+SunClock.signed(x.lng)+'　均时差 '+SunClock.signed(x.eot)+'</small>'
  const pairs=x.pillars.join('')
  const el=find('.elements')
  if(el.dataset.pairs!==pairs){
   el.dataset.pairs=pairs
   el.innerHTML=x.pillars.map((p,i)=>'<button data-do="pillars" title="'+p[0]+'属'+wx(p[0])+'，'+p[1]+'属'+wx(p[1])+'"><span>'+'年月日时'[i]+'柱</span><div>'+colored(p[0])+colored(p[1])+'</div></button>').join('')
  }
  if(find('#seasonPeek').dataset.n!==String(s.n)){
   find('#seasonPeek').dataset.n=s.n
   find('#seasonPeek').innerHTML='<strong>'+s.term+' · '+s.hou+'</strong><p>'+s.termNote+'</p><p>'+s.houNote+'</p>'
   animate(find('.currentSeason'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}])
  }
  lens.paintLand(s)
  const day=Todos.today()
  if(lastDay!==day&&!dragging&&!TaskCategory.busy()){lastDay=day;tasks()}
 }
 function ring(n){
  const arc=find('.sweep'),pin=find('.pinDot'),num=find('#pct')
  cancelAnimationFrame(spin)
  const start=performance.now(),from=lastPercent
  function step(now){
   const u=muted||reduced.matches?1:Math.min(1,(now-start)/690),f=1-(1-u)**4
   const v=lastPercent=from+(n-from)*f
   arc.style.strokeDasharray=v+' 100'
   pin.setAttribute('transform','rotate('+v*3.6+' 66 66)')
   num.textContent=Math.round(v)
   if(u<1)spin=requestAnimationFrame(step)
  }
  step(start)
 }
 function focus(){return Todos.onHome(db.todo,Todos.today())}
 function pickCategories(){
  const board=db.todo,day=Todos.today(),category=Todos.categories(board)
  const names=['',...board.lists],hidden=new Set(board.homeHidden),counts=new Map()
  for(const t of board.todos)if(Todos.inDay(t,category(t),day)){
   const name=category(t)
   counts.set(name,(counts.get(name)||0)+1)
  }
  show('首页显示分类','<div class="focusPicker"><p>默认待办始终显示。没设日期的默认任务会保留到完成当天结束。</p>'+
   '<div class="focusChoices">'+names.map((name,i)=>'<label><input type="checkbox" name="pick'+i+'" '+(!name?'checked disabled':hidden.has(name)?'':'checked')+'>'+TaskCategory.badge(name)+'<small>今天 '+(counts.get(name)||0)+' 项</small></label>').join('')+'</div>'+
   '<button type="button" id="editCategories">'+ico('Layers',15)+'前往待办管理分类</button></div>',x=>{
    if(board!==db.todo)return toast('待办已同步，请重新选择')
    Todos.setHidden(board,names.filter((name,i)=>name&&!x['pick'+i]))
    Todos.invalidateUndo?.()
    if(!save())return toast('保存失败，请稍后重试')
    closeD();tasks()
   })
  $('#editCategories').onclick=()=>{
   if(mod.querySelector('input:checked:not([checked]),input[checked]:not(:checked)'))return toast('请先保存分类选择')
   closeD();goPage('@todo')
  }
 }
 function tasks(){
  if(dragging)return
  const hidden=new Set(db.todo.homeHidden)
  hidden.delete('')
  const filter=find('.focusFilter')
  filter.classList.toggle('filtered',hidden.size>0)
  filter.title=hidden.size?'首页已隐藏 '+hidden.size+' 个分类':'首页显示分类'
  const category=Todos.categories(db.todo),list=Todos.onHome(db.todo,Todos.today(),category)
  const done=list.filter(t=>t.done).length
  const sig=JSON.stringify([db.todo.lists,list.map(t=>[t.id,t.title,t.important,t.done,category(t)])])
  if(taskKey===sig)return
  taskKey=sig
  find('#numDone').textContent=done;find('#numAll').textContent=list.length
  ring(list.length?Math.round(done*100/list.length):0)
  const box=find('#focusRows'),old=new Map([...box.children].map(n=>[n.dataset.id,n]))
  for(const t of list){
   let row=old.get(t.id)
   if(!row){
    row=document.createElement('div');row.className='checkRow';row.dataset.id=t.id
    row.innerHTML='<button data-do="check" class="doCheck">'+ico('Check',15)+'</button><button class="doTitle" data-do="edit"></button><button type="button" class="tdTag"></button><button class="gripTask" title="拖动排序" aria-label="拖动排序或按上下键">'+ico('GripVertical',16)+'</button>'
   }
   row.classList.toggle('finished',!!t.done)
   row.firstChild.setAttribute('aria-pressed',!!t.done);row.firstChild.setAttribute('aria-label',(t.done?'重新打开':'完成')+t.title)
   const label=row.children[1]
   label.title=t.title
   label.innerHTML='<span>'+esc(t.title)+'</span>'+(t.important?'<i></i>':'')
   TaskCategory.paint(row.querySelector('.tdTag'),category(t),t)
   box.append(row)
   if(!old.has(t.id)&&box.childElementCount<=6)animate(row,[{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],300)
   old.delete(t.id)
  }
  for(const n of old.values())n.remove()
  if(!list.length)box.innerHTML='<button data-do="add" class="emptyDay">'+ico('Plus')+'添加今天的第一件事</button>'
 }
 function reorder(){
  const box=find('#focusRows')
  const swap=(row,to)=>{
   const others=[...box.children],old=others.map(n=>n.getBoundingClientRect().top)
   const at=others.indexOf(row)
   if(at===to||!others[to])return
   box.insertBefore(row,to>at?others[to].nextSibling:others[to])
   others.forEach((n,i)=>{if(n!==row)animate(n,[{transform:'translateY('+(old[i]-n.getBoundingClientRect().top)+'px)'},{transform:'none'}],260)})
  }
  const commit=()=>{
   const pool=focus(),order=[...box.children].map(n=>pool.find(t=>t.id===n.dataset.id))
   if(order.length!==pool.length||order.some(i=>!i))return
   db.todo.todos=db.todo.todos.map(t=>pool.includes(t)?order.shift():t)
   Todos.invalidateUndo?.();save();panel()
  }
  box.onkeydown=e=>{
   if(!e.target.closest('.gripTask')||!['ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault();const n=e.target.closest('.checkRow');swap(n,[...box.children].indexOf(n)+(e.key==='ArrowUp'?-1:1));commit();n.lastChild.focus()
  }
  box.onpointerdown=e=>{
   const grip=e.target.closest('.gripTask')
   if(!grip||e.button!==0)return
   const row=grip.parentNode,boxRect=row.getBoundingClientRect()
   dragging={row,offset:e.clientY-boxRect.top,id:e.pointerId}
   row.classList.add('lift');box.setPointerCapture(e.pointerId);e.preventDefault()
  }
  box.onpointermove=e=>{
   if(!dragging||dragging.id!==e.pointerId)return
   const {row,offset}=dragging,rect=box.getBoundingClientRect()
   const nodes=[...box.children]
   const y=Math.min(rect.bottom-5,Math.max(rect.top+3,e.clientY))-rect.top+box.scrollTop
   if(box.scrollHeight>box.clientHeight){
    if(e.clientY>rect.bottom-10)box.scrollTop+=8
    if(e.clientY<rect.top+10)box.scrollTop-=8
   }
   const idx=Math.min(nodes.length-1,Math.floor(y/(row.offsetHeight+parseFloat(getComputedStyle(box).rowGap))))
   swap(row,idx);row.style.transform='translateY('+(e.clientY-offset-rect.top-row.offsetTop+box.scrollTop)+'px) scale(1.01)'
  }
  box.onlostpointercapture=box.onpointerup=box.onpointercancel=e=>{
   if(!dragging)return
   const {row}=dragging;dragging=null
   row.classList.remove('lift');const transform=row.style.transform;row.style.transform=''
   animate(row,[{transform},{transform:'none'}],310)
   if(e.type==='pointerup')commit();else{taskKey='';tasks()}
  }
 }
 function favs(){
  const links=db.mix.items, byId=new Map(links.map(n=>[n.id,n]))
  const defaults=[...new Set([...db.mix.pins,...links.filter(n=>n.parent==='desk').map(n=>n.id)])]
  return (str('picks')??defaults).map(id=>byId.get(id)).filter(Boolean).slice(0,8)
 }
 function symbolFor(n){
  if(/^data:image\/(png|webp);base64,/.test(n.iconData))
   return iconImage(n.iconData,n.pictureFit,n.pictureZoom,false,n.pictureX,n.pictureY)
  if(n.symbol)return esc(n.symbol)
  const brand=Object.hasOwn(logos,n.name)?logos[n.name]:''
  if(brand&&n.kind==='link'&&n.iconMode!=='preset')return brand
  const fallback={folder:'FolderOpen',note:'NotebookPen',link:'Globe',widget:'LayoutGrid'}
  return ico(document.getElementById('ic'+n.icon)?n.icon:fallback[n.kind],23)
 }
 function dock(){
  const fav=favs(),sig=JSON.stringify(fav)
  if(sig===favKey)return
  favKey=sig
  find('.docks').innerHTML=fav.map(n=>{
   const symbol=symbolFor(n)
   const site=n.kind==='link'&&!n.iconData&&!n.symbol&&sourceOf(n)==='site'&&
    !Object.hasOwn(logos,n.name)?lookupSite(n.url):null
   const probe=site?' data-need-icon="'+esc(site)+'"':''
   return '<button data-do="pin" data-v="'+esc(n.id)+'" title="'+esc(n.name)+'"><i'+probe+' data-logo="'+esc(n.name)+'">'+symbol+'</i><span>'+esc(n.name)+'</span></button>'
  }).join('')||'<button data-do="pick">选择常用入口</button>'
 }
 function draw(){
  if(!loaded||!live())return
  muted=!choice('effects',true)
  node.classList.toggle('still',muted)
  document.body.classList.toggle('zxStill',muted)
  document.body.classList.toggle('evening',choice('night',false))
  find('.sunSwitch').setAttribute('aria-checked',lights())
  const lensButton=find('.bubble'),wasHidden=lensButton.hidden
  lensButton.hidden=!choice('glass',true)
  if(season===null)art=str('art')||'ink'
  time();tasks();dock()
  if(wasHidden&&!lensButton.hidden)lens.position()
 }
 function quickAdd(){
  const names=['',...db.todo.lists],hidden=new Set(db.todo.homeHidden)
  hidden.delete('')
  const choices=names.map(n=>[n,Todos.categoryName(n)+(hidden.has(n)?' · 首页隐藏':'')])
  show('新增今日待办',Todos.titleField('','今天想做什么？')+
   options('bucket','所属分类',choices,'')+
   '<label class="dailyCarry"><input type="checkbox" name="carry" checked>未完成时每天显示<small>默认待办不设截止日期，完成后次日移出首页。</small></label>',x=>{
   const text=Todos.taskText(x.title)
   if(!text)return toast(Todos.tooLong)
   if(!text.title)return toast('请填写任务名称')
   if(db.todo.todos.length>=20000)return toast('清单已满，请先整理任务')
   Todos.invalidateUndo?.()
   db.todo.todos.unshift({...(x.bucket?{bucket:x.bucket}:{}),id:uid(),...text,parent:'',folded:false,important:false,due:!x.bucket&&x.carry?'':Todos.today(),done:0})
   const saved=save();panel();closeD();find('#focusRows').scrollTop=0
   if(saved&&hidden.has(x.bucket))toast('已添加至「'+Todos.categoryName(x.bucket)+'」，该分类在首页隐藏')
  },'添加')
  const form=mod.querySelector('form')
  form.elements.title.oninput=()=>Todos.textHint(form)
  form.elements.bucket.onchange=()=>{form.querySelector('.dailyCarry').hidden=!!form.elements.bucket.value}
  TaskCategory.addShortcut(form)
 }
 function pick(){
  const current=favs().map(n=>n.id)
  show('常用入口','<p>选择最多八项，按勾选顺序排列。</p><div class="pickStudy">'+db.mix.items.map(n=>'<label><input type="checkbox" value="'+esc(n.id)+'" '+(current.includes(n.id)?'checked':'')+'>'+esc(n.name)+'</label>').join('')+'</div>',()=>{
   update({picks:current});closeD();dock()
  })
  mod.querySelector('.pickStudy').onchange=e=>{
   const el=e.target
   if(el.checked){
    if(current.length>=8){el.checked=false;toast('最多保留八个入口');return}
    current.push(el.value)
   }else current.splice(current.indexOf(el.value),1)
  }
 }
 function prefs(){
  show('浮翠 · 外观','<div class="studyOptions"><label><input type="checkbox" name="enabled" '+(choice('enabled',true)?'checked':'')+'>下次打开时默认显示浮翠</label><label><input type="checkbox" name="effects" '+(!muted?'checked':'')+'>动效与数字滚动</label><label><input type="checkbox" name="glass" '+(!find('.bubble').hidden?'checked':'')+'>山水放大镜</label><label><input type="checkbox" name="photo" '+(art==='photo'?'checked':'')+'>使用七十二候实景</label><button type="button" class="solid" id="editOld">进入原版首页，调整组件</button></div>',x=>{
   season=null
   update({enabled:!!x.enabled,effects:!!x.effects,glass:!!x.glass,art:x.photo?'photo':'ink'})
   closeD()
  })
  $('#editOld').onclick=()=>{closeD();mode(false)}
 }
 function moveNav(button){
  const plate=find('.floatNav i')
  plate.style.width=button.offsetWidth+'px';plate.style.transform='translateX('+button.offsetLeft+'px)'
  find('.floatNav').querySelectorAll('button').forEach(el=>el.classList.toggle('hoverNav',button===el))
 }
 async function action(e){
  const el=e.target.closest('[data-do]');if(!el)return
  const act=el.dataset.do,id=el.closest('[data-id]')?.dataset.id,x=currentSolar()
  if(el.closest('.floatNav'))moveNav(el)
  if(act==='night'){
   const night=document.body.classList.toggle('evening');update({night});el.setAttribute('aria-checked',night);time()
  }else if(act==='prefs')prefs()
  else if(act==='me')profile()
  else if(act==='expand')mode(false)
  else if(act==='reveal'){art=art==='ink'?'photo':'ink';update({art});time()}
  else if(act==='home')up()
  else if(act==='desk')goPage('home')
  else if(act==='todo')goPage('@todo')
  else if(act==='notes'||act==='sky'){
   const page=db.pages.find(p=>p.id===act)||db.pages.find(p=>p.items.some(i=>i.kind===(act==='sky'?'almanac':'note')))
   if(page)goPage(page.id)
   else if(act==='sky'){show('时令历书','<div class="calBox"></div>');calendar()}
   else toast('请先在面板添加随手记页面')
  }
  else if(act==='find')finder()
  else if(act==='pin')launchPin(el.dataset.v)
  else if(act==='pick')pick()
  else if(act==='categories')pickCategories()
  else if(act==='add')quickAdd()
  else if(act==='check'){await Todos.load();Todos.studyToggle?.(id);tasks()}
  else if(act==='edit')Todos.open(id)
  else if(act==='prev'||act==='next'||act==='live'){
   const n=((season??x.scene)+(act==='prev'?71:1))%72
   season=act==='live'||n===x.scene?null:n
   art=season===null?(str('art')||'ink'):'photo';time()
  }else if(act==='season'){
   const s=sceneInfo(season??x.scene)
   show(s.term+' · '+s.hou,'<p>'+s.termNote+'</p><p>'+s.houNote+'</p><button type="button" class="solid" id="openGallery">七十二候风景</button>')
   $('#openGallery').onclick=()=>{closeD();mode(false);setTimeout(()=>{chooserIndex=season??x.scene;chooser()},400)}
  }else if(act==='hour'){
   find('#hourPeek').classList.toggle('showHint')
  }else if(act==='pillars'){
   show('四柱五行','<div class="studyPairs">'+x.pillars.map((v,i)=>'<div>'+'年月日时'[i]+'柱　'+colored(v[0],true)+'　'+colored(v[1],true)+'</div>').join('')+'</div><button type="button" class="solid" data-act="records">时辰记录</button>')
  }else if(act==='copy'){
   try{
    await navigator.clipboard.writeText(x.pillars.join(' '))
    el.innerHTML=ico('Check',18);el.classList.add('copied');toast('四柱已复制')
    setTimeout(()=>{el.innerHTML=ico('Copy',18);el.classList.remove('copied')},1650)
   }catch{show('复制四柱','<input readonly value="'+x.pillars.join(' ')+'">');mod.querySelector('input').select()}
  }
 }
 function mount(){
  if(loaded||!account?.presets||window.frameElement?.phoneLayout)return
  loaded=true
  const enabled=choice('enabled',true)
  node.hidden=!enabled;back.hidden=enabled
  document.body.classList.toggle('floatStudy',enabled)
  $('#view').inert=enabled;$('#mast').inert=enabled
  find('#marks').innerHTML=Array.from({length:80},(_,i)=>'<path d="M66 3v'+(i%5?'5':'8')+'" transform="rotate('+i*4.5+' 66 66)"/>').join('')
  node.addEventListener('click',action)
  const nav=find('.floatNav'),reset=()=>moveNav(nav.querySelector('button'))
  nav.onpointerover=nav.onfocusin=e=>{const b=e.target.closest('button');if(b)moveNav(b)}
  nav.onpointerleave=nav.onfocusout=reset
  window.addEventListener('resize',reset);window.addEventListener('scroll',()=>{if(scrollY<20)reset()},{passive:true})
  back.onclick=()=>mode(true)
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.hourChip'))find('#hourPeek').classList.remove('showHint')})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')find('#hourPeek').classList.remove('showHint')})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()})
  reorder();lens.make();draw();reset()
  setInterval(time,1000)
 }
 return {mount,draw,longCover,quickAdd,busy:()=>!!dragging}
})()

;if(!HomeCanvas.startFrame()){if(account){syncHome.start();startMember()}else boot();Study.mount();startMix();if(account){Modules.start();NoteEntry.start()}}
