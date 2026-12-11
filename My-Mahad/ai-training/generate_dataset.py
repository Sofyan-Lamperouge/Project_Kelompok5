"""My-Mahad V2: 315 synthetic base scenarios, 10 variants each."""
import csv
import random
from collections import Counter
from pathlib import Path

SEED = 42
BASE_DIR = Path(__file__).resolve().parent
OUTPUT = BASE_DIR / 'dataset' / 'complaints.csv'
# Each line describes a distinct base scenario, grouped by facility and severity.
RAW = {
'Tempat Tidur': {
'rendah': '''Kasur terdapat noda kecil|Cat rangka tempat tidur mengelupas|Permukaan kasur sedikit kusam|Dipan berbunyi pelan tetapi stabil|Sudut ranjang terdapat goresan|Label merek kasur terlepas|Warna kepala ranjang memudar|Sarung kasur sedikit berbulu|Ada bekas stiker pada dipan|Finishing kayu ranjang tidak rata|Penutup baut ranjang hilang tetapi baut aman|Motif kasur mulai pudar|Debu menempel pada rangka ranjang|Lapisan dekoratif dipan terkelupas|Bagian luar laci ranjang lecet''',
'sedang': '''Kasur sudah kempes dan tidak nyaman|Penyangga tambahan tempat tidur patah tetapi rangka masih stabil|Rangka kasur bergoyang ringan tanpa risiko jatuh|Papan alas tempat tidur retak kecil|Kasur berlubang dan sulit digunakan|Pegas kasur terasa menekan punggung|Roda laci ranjang macet|Kasur basah sehingga tidak bisa dipakai tidur|Busa kasur menggumpal|Alas ranjang melengkung dan mengganggu tidur|Sambungan kepala ranjang longgar tetapi tidak berisiko jatuh|Ukuran kasur tidak pas dengan dipan|Laci bawah ranjang tidak dapat dibuka|Ranjang berbunyi keras setiap bergerak tetapi tetap stabil|Jahitan kasur terbuka dan busa keluar''',
 'tinggi': '''Rangka tempat tidur hampir roboh|Ranjang tingkat atas hampir jatuh|Besi ranjang patah dan berujung tajam|Tempat tidur ambruk saat digunakan|Penyangga ranjang hampir menimpa penghuni|Tangga ranjang susun lepas saat dinaiki|Pagar pengaman ranjang atas hilang sehingga penghuni bisa jatuh|Paku ranjang menonjol dan menusuk kaki|Kasur terkena api dan mulai berasap|Balok utama dipan patah saat penghuni tidur|Pegas kasur mencuat dan melukai kulit|Ranjang susun miring dan tidak stabil|Kepala ranjang berat hampir jatuh ke penghuni|Kayu alas ranjang ambles saat dinaiki|Sambungan ranjang atas terlepas dan mengancam penghuni bawah''',
},
'Meja Belajar': {
'rendah': '''Permukaan meja belajar tergores|Cat meja belajar mulai pudar|Meja terdapat noda kecil|Lapisan meja sedikit mengelupas tanpa bagian tajam|Warna meja belajar tidak merata|Bekas stiker melekat pada meja|Pegangan laci meja kusam|Ada bekas tinta pada meja belajar|Sudut meja lecet ringan|Lapisan dekoratif kaki meja memudar|Meja berdebu tetapi dapat dipakai|Motif kayu meja mulai hilang|Ada bekas gelas pada permukaan meja|Laci meja berbunyi kecil tetapi lancar|Penutup sekrup meja hilang tanpa risiko luka''',
'sedang': '''Laci meja belajar macet|Kaki meja belajar patah dan meja sudah tidak dipakai serta disimpan aman|Meja bergoyang ringan saat menulis tanpa risiko roboh|Permukaan meja retak kecil dan mengganggu menulis|Laci meja tidak bisa ditutup|Rel laci meja bengkok|Permukaan meja melengkung sehingga buku sulit diletakkan|Gagang laci meja lepas|Kunci laci meja tidak berfungsi|Meja tidak rata sehingga laptop sulit diletakkan|Penyangga rak buku meja longgar tetapi rak kosong|Lapisan meja menggelembung dan mengganggu belajar|Sekat laci meja rusak|Papan keyboard meja macet|Meja terkena air dan permukaannya membengkak''',
 'tinggi': '''Meja belajar hampir roboh menimpa kaki|Kaca meja pecah dan melukai tangan|Paku tajam mencuat dari meja belajar|Meja ambruk saat digunakan|Bagian meja terlepas dan hampir melukai penghuni|Rak berat di atas meja hampir jatuh|Kaki meja retak parah dan tidak mampu menahan beban|Sudut logam meja tajam dan melukai lengan|Meja lipat tiba tiba menutup menjepit jari|Permukaan kaca meja retak besar dan berisiko pecah|Meja terbakar dan mengeluarkan asap|Laci berat meja jatuh mengenai kaki|Papan meja terlepas ketika mahasiswa bersandar|Rangka meja miring dan hampir menimpa pengguna|Serpihan kayu tajam meja menusuk telapak tangan''',
},
'Pintu / Jendela': {
'rendah': '''Cat pintu kamar mengelupas|Pintu sedikit berdecit saat dibuka|Kaca jendela terlihat kusam|Bingkai jendela terdapat goresan|Warna pintu kamar mulai pudar|Stiker nomor pada pintu terkelupas|Gagang jendela terlihat kusam|Ada noda kecil pada kaca jendela|Karet dekoratif pintu berubah warna|Terdapat bekas selotip pada bingkai jendela|Cat engsel pintu sedikit berkarat tetapi kuat|Tirai jendela sedikit kusut|Pintu terdapat lecet kecil|Kusen jendela berdebu|Bunyi rel jendela pelan tanpa hambatan''',
'sedang': '''Gagang pintu kamar rusak tetapi pintu masih aman dibuka|Jendela sulit dibuka tetapi ventilasi lain tersedia|Engsel pintu mulai longgar tanpa risiko lepas|Pintu kamar sulit ditutup namun kunci berfungsi|Rel jendela macet|Karet jendela rusak dan air hujan menetes sedikit|Gagang jendela lepas namun jendela terkunci aman|Daun pintu bergesekan dengan lantai|Tirai jendela tidak dapat digeser|Penahan pintu rusak|Kusen pintu mengembang dan menghambat bukaan|Jendela tidak bisa ditutup rapat tetapi penguncian aman|Pegas penutup pintu tidak bekerja|Lubang intip pintu buram sehingga sulit digunakan|Rel pintu geser kotor dan sulit digerakkan''',
 'tinggi': '''Pintu kamar tidak bisa dibuka dari dalam|Kaca jendela pecah dan hampir jatuh|Pintu kamar hampir lepas dari engsel|Kunci pintu rusak sehingga kamar tidak aman|Bingkai jendela hampir roboh menimpa penghuni|Jendela lantai atas terbuka tanpa pengaman|Pintu keluar terhalang dan penghuni terjebak|Pecahan kaca jendela melukai tangan|Daun pintu berat jatuh menimpa kaki|Kusen pintu retak besar dan hampir runtuh|Jendela tidak bisa dikunci dan dapat dibuka dari luar|Pintu darurat macet saat hendak digunakan|Engsel jendela putus sehingga kaca menggantung|Gagang pintu patah dan penghuni terkunci di kamar|Pintu otomatis menjepit tangan penghuni''',
},
'Lemari': {
'rendah': '''Cat lemari mulai mengelupas|Permukaan lemari tergores|Lemari terdapat noda kecil|Warna pintu lemari memudar|Pintu lemari sedikit berdecit|Bekas stiker menempel di lemari|Pegangan lemari kusam|Rak lemari berdebu|Finishing lemari tidak rata|Bagian luar laci lemari lecet|Motif kayu lemari pudar|Penutup dekoratif lemari terlepas|Ada bekas tinta pada sisi lemari|Cermin lemari sedikit buram|Lapisan luar lemari menguning''',
'sedang': '''Kunci lemari macet|Pintu lemari tidak bisa ditutup|Rak lemari patah ringan dan sudah dikosongkan|Engsel pintu lemari longgar tetapi pintu tetap aman|Laci lemari tidak bisa dibuka|Rel pintu geser lemari macet|Gagang lemari terlepas|Batang gantungan lemari bengkok|Papan dasar lemari melengkung|Bagian belakang lemari berlubang kecil|Laci lemari sulit ditutup|Magnet penutup lemari tidak berfungsi|Sekat lemari lepas dan barang sulit ditata|Lemari lembap sehingga pakaian sulit disimpan|Kaki lemari tidak rata tetapi lemari stabil''',
 'tinggi': '''Lemari hampir roboh menimpa penghuni|Kaca lemari pecah dan berserakan|Pintu lemari besar hampir jatuh|Lemari ambruk saat dibuka|Bagian besi lemari tajam dan melukai tangan|Rak lemari berat jatuh mengenai kepala|Lemari tinggi miring dan penyangganya patah|Cermin lemari retak besar dan menggantung|Paku panjang mencuat dari lemari dan menusuk kulit|Laci lemari jatuh menimpa kaki|Lemari berasap karena terbakar|Sambungan lemari terlepas dan dindingnya hampir runtuh|Pintu lemari menjepit jari hingga terluka|Bagian atas lemari terlepas dan hampir menimpa penghuni|Lemari tidak stabil setelah salah satu kaki utamanya patah''',
},
'Lampu': {
'rendah': '''Lampu kamar sedikit redup tetapi cukup terang|Penutup lampu terlihat kusam|Cahaya lampu kurang merata tetapi aktivitas normal|Warna cahaya lampu tidak seragam|Pelindung lampu terdapat noda|Bingkai lampu berubah warna|Kap lampu berdebu|Lampu dekoratif sedikit redup|Permukaan saklar lampu tergores|Warna kap lampu memudar|Ada bekas stiker pada rumah lampu|Lampu hias tidak sesuai warna yang diinginkan|Penutup saklar lampu kusam tetapi utuh|Lampu sedikit terlalu terang namun masih nyaman|Lampu tidur berubah warna tetapi berfungsi''',
'sedang': '''Lampu kamar tidak menyala|Saklar lampu tidak berfungsi|Lampu koridor mati tetapi lampu lain tersedia|Lampu sering berkedip tanpa tanda terbakar|Lampu meja belajar rusak|Lampu membaca mati dan mengganggu belajar|Lampu butuh waktu lama untuk menyala|Lampu mati sendiri setelah beberapa menit tanpa panas atau asap|Tombol pengatur terang lampu macet|Satu lampu plafon mati dan ruangan masih cukup terang|Lampu sensor tidak merespons gerakan|Lampu kamar mandi mati tetapi penerangan cadangan tersedia|Lampu tidur tidak bisa dimatikan melalui saklar|Lampu darurat cadangan tidak mengisi daya tetapi sistem utama normal|Pengatur arah lampu belajar macet''',
 'tinggi': '''Fitting lampu mengeluarkan percikan api|Kabel lampu terbakar dan mengeluarkan asap|Saklar lampu menyebabkan sengatan listrik|Lampu pecah dan serpihannya berjatuhan|Instalasi lampu mengalami korsleting|Rumah lampu meleleh karena panas berlebihan|Lampu plafon berat menggantung dan hampir jatuh|Kabel lampu terbuka dan dapat tersentuh|Lampu darurat mati saat jalur evakuasi gelap|Bohlam meledak dan melukai penghuni|Saklar lampu berbau hangus dan berasap|Air masuk ke fitting lampu yang masih bertegangan|Lampu memercik ketika dinyalakan|Lampu gantung terlepas dari penyangganya|Seluruh lampu tangga mati sehingga penghuni berisiko jatuh''',
},
'Kamar Mandi': {
'rendah': '''Keramik kamar mandi terdapat noda|Cat dinding kamar mandi sedikit pudar|Gantungan handuk berkarat ringan|Permukaan wastafel sedikit tergores|Cermin kamar mandi terlihat kusam|Warna tutup kloset memudar|Ada kerak kecil pada kepala shower|Tempat sabun sedikit lecet|Bingkai cermin kamar mandi kusam|Nat keramik berubah warna tanpa kebocoran|Gagang keran kusam tetapi berfungsi|Tirai kamar mandi sedikit kusut|Rak sabun berdebu|Ada bercak air pada kaca kamar mandi|Tanda petunjuk kamar mandi mulai pudar''',
'sedang': '''Keran kamar mandi bocor ringan|Saluran air kamar mandi tersumbat sebagian|Shower tidak mengeluarkan air tetapi ada keran lain|Kloset sulit disiram|Pembuangan air wastafel tidak lancar|Tuas flush kloset macet|Keran wastafel sulit diputar|Selang shower bocor sedikit|Rak sabun terlepas tanpa bagian tajam|Pintu bilik mandi sulit ditutup tetapi tidak mengunci penghuni|Air shower mengalir terlalu kecil|Bak mandi bocor perlahan|Ventilasi kamar mandi tidak berfungsi dan ruangan lembap|Penutup saluran wastafel macet|Tangki kloset terus mengisi air tanpa meluap''',
 'tinggi': '''Air kamar mandi meluap hingga membanjiri kamar|Limbah kloset meluap ke lantai|Pipa air pecah dan menyebabkan banjir|Keramik lantai pecah dan melukai kaki|Plafon kamar mandi hampir runtuh|Air menyentuh kabel listrik terbuka di kamar mandi|Wastafel berat terlepas dari dinding|Cermin kamar mandi pecah dan serpihannya melukai penghuni|Seluruh pasokan air bersih kamar mandi terputus tanpa alternatif|Lantai kamar mandi sangat licin dan sudah menyebabkan penghuni jatuh|Pemanas air kamar mandi menyetrum pengguna|Kloset retak besar dan bocor limbah|Pintu bilik mandi macet dan penghuni terjebak|Pipa air panas pecah dan menyebabkan luka bakar|Saluran limbah kamar mandi memuntahkan kotoran ke area hunian''',
},
'Lainnya': {
'rendah': '''Cat dinding kamar mulai kusam|Kursi belajar terdapat goresan|Kipas angin sedikit berdecit tetapi stabil|Gantungan pakaian terlihat kusam|Dinding kamar terdapat noda kecil|Permukaan stopkontak kusam tetapi utuh|Tutup tempat sampah tergores|Warna tirai kamar memudar|Rak sepatu terdapat lecet kecil|Bingkai jam dinding kusam|Karpet kamar sedikit bernoda|Pelapis kursi berubah warna|Penutup remote kipas tergores|Papan informasi asrama mulai pudar|Ada bekas stiker pada dinding kamar''',
'sedang': '''Kipas angin tidak berputar|Kaki kursi belajar patah dan kursi sudah disimpan aman|Stopkontak tidak berfungsi tanpa panas atau percikan|Sinyal wifi kamar sering terputus|Gantungan pakaian tidak bisa digunakan|Remote kipas tidak merespons|Rak sepatu bengkok dan sulit dipakai|Tutup tempat sampah tidak dapat ditutup|Jam dinding berhenti berputar|Tirai kamar macet saat digeser|Dispenser air tidak mengeluarkan air tetapi sumber lain tersedia|Kursi belajar bergoyang ringan dan tidak nyaman|Papan informasi lepas namun sudah diamankan|AC tidak dingin dan mengganggu istirahat|Karpet kamar basah sehingga tidak bisa digunakan''',
 'tinggi': '''Stopkontak mengeluarkan percikan api|Kipas angin mengeluarkan asap|Plafon kamar hampir runtuh|Dinding kamar retak besar dan hampir roboh|Kabel listrik terbuka dan menyetrum penghuni|Kipas plafon terlepas dan hampir jatuh|Stopkontak meleleh dan berbau hangus|Kursi ambruk saat diduduki dan melukai penghuni|Rak sepatu berat hampir roboh menimpa penghuni|Pecahan keramik koridor melukai kaki|Pipa gas bocor dan tercium bau menyengat|Alarm kebakaran tidak bekerja saat ada asap|Panel listrik mengeluarkan asap|Atap bocor deras hingga mengenai instalasi listrik|Papan informasi besar hampir jatuh ke jalur penghuni''',
},
}

VARIANTS = [
    '{base}', 'Tolong dicek, {lower}.', 'Mohon bantuannya karena {lower}.',
    'Saya ingin melaporkan bahwa {lower}.', 'Mau lapor, {lower}.',
    'Pak/Bu, {lower}.', 'Min, {informal}.', 'Permisi kak, {informal}.',
    'Minta tolong ya, {short}.', '{short}, mohon dibantu.',
]
INFORMAL = {'tidak':'nggak','sudah':'udah','sedikit':'agak','sulit':'susah','terdapat':'ada','mengeluarkan':'keluar'}
SHORT = {'tidak':'gak','sudah':'sdh','karena':'krn','kamar':'kmr','yang':'yg','saat':'pas','bisa':'bsa','lampu':'lmpu'}

def replace_words(text, mapping):
    return ' '.join(mapping.get(w, w) for w in text.lower().split())

def generate_dataset():
    rows = []
    for category_id, (category, levels) in enumerate(RAW.items()):
        for priority, block in levels.items():
            scenarios = block.split('|')
            assert len(scenarios) == 15, (category, priority)
            for i, base in enumerate(scenarios):
                group = f'V2_C{category_id}_{priority}_G{i:02d}'
                for variant in VARIANTS:
                    text = variant.format(base=base, lower=base.lower(), informal=replace_words(base, INFORMAL), short=replace_words(base, SHORT))
                    rows.append(dict(text=text, kategori=category, prioritas=priority, group_id=group, source='sintetis'))
    random.Random(SEED).shuffle(rows)
    assert len(rows) == 3150
    assert len({r['text'].strip().lower() for r in rows}) == len(rows), 'Duplicate text'
    return rows

def main():
    rows = generate_dataset()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open('w', newline='', encoding='utf-8-sig') as f:
        writer = csv.DictWriter(f, fieldnames=['text','kategori','prioritas','group_id','source'])
        writer.writeheader()
        writer.writerows(rows)
    print('DATASET AI MY-MAHAD V2')
    print('Total data:', len(rows))
    print('Total group:', len({r['group_id'] for r in rows}))
    for (category, priority), count in sorted(Counter((r['kategori'],r['prioritas']) for r in rows).items()):
        print(f'{category:20} {priority:8} {count}')
    print('Output:', OUTPUT)

if __name__ == '__main__':
    main()
