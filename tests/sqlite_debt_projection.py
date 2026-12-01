import sqlite3, pathlib, unittest
class Projection(unittest.TestCase):
 def setUp(self):
  self.db=sqlite3.connect(':memory:'); self.db.execute('PRAGMA foreign_keys=ON')
  source=pathlib.Path('src/database/local.ts').read_text(); schema=source.split('PRAGMA journal_mode=WAL;')[1].split('PRAGMA user_version=5;')[0]; self.db.executescript(schema)
  self.db.execute("INSERT INTO accounts VALUES('a','Bank','BOB','bank')")
  self.db.execute("INSERT INTO movements VALUES('m','opening','a',NULL,NULL,10000,'2026-01-01','opening')")
  self.db.execute("INSERT INTO debts_local VALUES('d','debt','Creditor','a',5000,'2026-01-01')")
 def test_projection(self):
  self.db.execute("INSERT INTO debt_cash_local VALUES('o','d',NULL,'capital_in','a',5000,'2026-01-01','loan')")
  self.db.execute("INSERT INTO debt_payments_local VALUES('p','d',2000,100,'2026-01-02')")
  self.db.execute("INSERT INTO debt_cash_local VALUES('c','d','p','capital_out','a',2000,'2026-01-02','principal')")
  self.db.execute("INSERT INTO debt_cash_local VALUES('i','d','p','expense','a',100,'2026-01-02','interest')")
  self.assertEqual(self.db.execute("SELECT SUM(CASE WHEN kind IN ('opening','income','capital_in') THEN amount ELSE -amount END) FROM financial_movements_local").fetchone()[0],12900)
  self.assertEqual(self.db.execute("SELECT SUM(amount) FROM financial_movements_local WHERE kind='expense'").fetchone()[0],100)
  with self.assertRaises(sqlite3.IntegrityError): self.db.execute("INSERT INTO debt_cash_local VALUES('duplicate','d','p','expense','a',100,'2026-01-02','interest')")
 def test_legacy_no_retroactive_cash(self):
  self.db.execute("INSERT INTO debt_payments_local VALUES('old','d',1000,100,'2026-01-02')")
  self.assertEqual(self.db.execute('SELECT COUNT(*) FROM financial_movements_local').fetchone()[0],1)
if __name__=='__main__': unittest.main()
