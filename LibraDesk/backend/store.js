const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const schema = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS books (
 id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, author TEXT NOT NULL DEFAULT '', isbn TEXT DEFAULT '', category TEXT DEFAULT 'General', publisher TEXT DEFAULT '', publication_year INTEGER, shelf TEXT DEFAULT '', total_copies INTEGER NOT NULL DEFAULT 1, available_copies INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS members (
 id INTEGER PRIMARY KEY AUTOINCREMENT, member_code TEXT NOT NULL UNIQUE, full_name TEXT NOT NULL, email TEXT DEFAULT '', phone TEXT DEFAULT '', department TEXT DEFAULT '', address TEXT DEFAULT '', joined_on TEXT NOT NULL DEFAULT (date('now')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS transactions (
 id INTEGER PRIMARY KEY AUTOINCREMENT, book_id INTEGER NOT NULL REFERENCES books(id), member_id INTEGER NOT NULL REFERENCES members(id), issued_on TEXT NOT NULL, due_on TEXT NOT NULL, returned_on TEXT, fine_amount REAL NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Issued', notes TEXT DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY PRIMARY KEY, value TEXT NOT NULL);
`.replace('TEXT PRIMARY PRIMARY KEY', 'TEXT PRIMARY KEY');

const defaults = { library_name: 'LibraDesk Library', librarian_name: '', fine_per_day: '20', loan_days: '14', currency: 'PKR', theme: 'dark' };

async function createLibraryStore(userDataDir) {
  const SQL = await initSqlJs({ locateFile: file => path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', file) });
  const dbPath = path.join(userDataDir, 'library.sqlite');
  let db = fs.existsSync(dbPath) ? new SQL.Database(fs.readFileSync(dbPath)) : new SQL.Database();
  db.run(schema);
  for (const [k, v] of Object.entries(defaults)) db.run('INSERT OR IGNORE INTO settings(key,value) VALUES (?,?)', [k, v]);
  const saveDisk = () => { fs.writeFileSync(dbPath, Buffer.from(db.export())); };
  saveDisk();
  function all(sql, params = []) { const stmt = db.prepare(sql); stmt.bind(params); const out=[]; while(stmt.step()) out.push(stmt.getAsObject()); stmt.free(); return out; }
  function one(sql, params = []) { return all(sql, params)[0] || null; }
  function run(sql, params = []) { db.run(sql, params); saveDisk(); }
  function listBooks({ search = '' } = {}) { const q=`%${search.trim()}%`; return all(`SELECT * FROM books WHERE (?='' OR title LIKE ? OR author LIKE ? OR isbn LIKE ? OR category LIKE ?) ORDER BY title COLLATE NOCASE`, [search, q, q, q, q]); }
  function listMembers({ search = '' } = {}) { const q=`%${search.trim()}%`; return all(`SELECT * FROM members WHERE (?='' OR full_name LIKE ? OR member_code LIKE ? OR email LIKE ? OR phone LIKE ?) ORDER BY full_name COLLATE NOCASE`, [search, q, q, q, q]); }
  function listTransactions({ search = '', status = '' } = {}) { const q=`%${search.trim()}%`; return all(`SELECT t.*, b.title AS book_title, b.author AS book_author, m.full_name AS member_name, m.member_code FROM transactions t JOIN books b ON b.id=t.book_id JOIN members m ON m.id=t.member_id WHERE (?='' OR t.status=?) AND (?='' OR b.title LIKE ? OR m.full_name LIKE ? OR m.member_code LIKE ?) ORDER BY t.id DESC`, [status, status, search, q, q, q]); }
  return {
    dashboard() {
      const counts = one(`SELECT (SELECT COUNT(*) FROM books) book_titles,(SELECT COALESCE(SUM(total_copies),0) FROM books) total_copies,(SELECT COUNT(*) FROM members) members,(SELECT COUNT(*) FROM transactions WHERE status='Issued') issued,(SELECT COUNT(*) FROM transactions WHERE status='Issued' AND due_on<date('now')) overdue`);
      const recent = all(`SELECT t.id,t.issued_on,t.due_on,t.status,b.title book_title,m.full_name member_name FROM transactions t JOIN books b ON b.id=t.book_id JOIN members m ON m.id=t.member_id ORDER BY t.id DESC LIMIT 7`);
      const categories = all('SELECT category, COUNT(*) count FROM books GROUP BY category ORDER BY count DESC LIMIT 6');
      return { ...counts, recent, categories };
    },
    listBooks, listMembers, listTransactions,
    saveBook(data) {
      if (!data.title?.trim() || !data.author?.trim()) throw new Error('Book title and author are required.');
      const copies = Math.max(1, parseInt(data.total_copies,10) || 1);
      if (data.id) {
        const current = one('SELECT total_copies,available_copies FROM books WHERE id=?',[data.id]); if(!current) throw new Error('Book not found.');
        const issued = current.total_copies - current.available_copies;
        if (copies < issued) throw new Error(`You cannot reduce total copies below the ${issued} currently issued copy/copies.`);
        run(`UPDATE books SET title=?,author=?,isbn=?,category=?,publisher=?,publication_year=?,shelf=?,total_copies=?,available_copies=? WHERE id=?`, [data.title.trim(), data.author.trim(), data.isbn||'', data.category||'General', data.publisher||'', data.publication_year||null, data.shelf||'', copies, copies-issued, data.id]);
        return { id: data.id };
      }
      run(`INSERT INTO books(title,author,isbn,category,publisher,publication_year,shelf,total_copies,available_copies) VALUES(?,?,?,?,?,?,?,?,?)`, [data.title.trim(), data.author.trim(), data.isbn||'', data.category||'General', data.publisher||'', data.publication_year||null, data.shelf||'', copies, copies]);
      return { id: one('SELECT last_insert_rowid() id').id };
    },
    deleteBook(id) { if(one(`SELECT id FROM transactions WHERE book_id=?`,[id])) throw new Error('Cannot delete this book because it has transaction history. Preserve records by keeping the book in the catalog.'); run('DELETE FROM books WHERE id=?',[id]); },
    saveMember(data) {
      if(!data.full_name?.trim()) throw new Error('Member name is required.');
      const code = data.member_code?.trim() || `MEM-${Date.now().toString().slice(-6)}`;
      if(data.id) run('UPDATE members SET member_code=?,full_name=?,email=?,phone=?,department=?,address=? WHERE id=?',[code,data.full_name.trim(),data.email||'',data.phone||'',data.department||'',data.address||'',data.id]);
      else run('INSERT INTO members(member_code,full_name,email,phone,department,address) VALUES(?,?,?,?,?,?)',[code,data.full_name.trim(),data.email||'',data.phone||'',data.department||'',data.address||'']);
      return { member_code: code };
    },
    deleteMember(id) { if(one(`SELECT id FROM transactions WHERE member_id=?`,[id])) throw new Error('Cannot delete a member with transaction history. Preserve records by keeping the member in the directory.'); run('DELETE FROM members WHERE id=?',[id]); },
    issueBook(data) {
      const book=one('SELECT * FROM books WHERE id=?',[data.book_id]); const member=one('SELECT * FROM members WHERE id=?',[data.member_id]);
      if(!book || !member) throw new Error('Please select a valid book and member.');
      if(book.available_copies<1) throw new Error('No copies of this book are currently available.');
      const settings=this.getSettings(); const loanDays=Math.max(1,parseInt(settings.loan_days,10)||14);
      const issued=data.issued_on || new Date().toISOString().slice(0,10); const due=data.due_on || new Date(Date.now()+loanDays*86400000).toISOString().slice(0,10);
      run('INSERT INTO transactions(book_id,member_id,issued_on,due_on,status,notes) VALUES(?,?,?,?,?,?)',[book.id,member.id,issued,due,'Issued',data.notes||'']);
      run('UPDATE books SET available_copies=available_copies-1 WHERE id=?',[book.id]); return { success:true };
    },
    returnBook(id) {
      const t=one(`SELECT * FROM transactions WHERE id=? AND status='Issued'`,[id]); if(!t) throw new Error('This transaction is not currently active.');
      const settings=this.getSettings(); const fineRate=Math.max(0,parseFloat(settings.fine_per_day)||0);
      const today=new Date(); const due=new Date(t.due_on+'T00:00:00'); const days=Math.max(0,Math.floor((today-due)/86400000)); const fine=days*fineRate; const returned=today.toISOString().slice(0,10);
      run(`UPDATE transactions SET returned_on=?,fine_amount=?,status='Returned' WHERE id=?`,[returned,fine,id]); run('UPDATE books SET available_copies=available_copies+1 WHERE id=?',[t.book_id]); return { fine, overdue_days:days };
    },
    getSettings() { const rows=all('SELECT key,value FROM settings'); return Object.fromEntries(rows.map(x=>[x.key,x.value])); },
    saveSettings(data) { for(const [key,value] of Object.entries(data)) if(defaults.hasOwnProperty(key)) run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',[key,String(value)]); return this.getSettings(); },
    backup(file) { fs.writeFileSync(file,Buffer.from(db.export())); },
    restore(file) { const restored=new SQL.Database(fs.readFileSync(file)); restored.run('PRAGMA foreign_keys=ON'); db.close(); db=restored; saveDisk(); }
  };
}
module.exports = { createLibraryStore };
