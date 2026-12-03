import session from "express-session";

export class SqliteSessionStore extends session.Store {
  constructor(database) {
    super();
    this.db = database;
    this.getStmt = database.prepare(
      "SELECT sess FROM sessions WHERE sid = ? AND expire > ?",
    );
    this.setStmt = database.prepare(`
      INSERT INTO sessions (sid, sess, expire)
      VALUES (?, ?, ?)
      ON CONFLICT(sid) DO UPDATE SET
        sess = excluded.sess,
        expire = excluded.expire
    `);
    this.destroyStmt = database.prepare("DELETE FROM sessions WHERE sid = ?");
    this.touchStmt = database.prepare("UPDATE sessions SET expire = ? WHERE sid = ?");
    this.cleanStmt = database.prepare("DELETE FROM sessions WHERE expire <= ?");
  }

  get(sid, callback) {
    try {
      const row = this.getStmt.get(sid, Date.now());
      callback(null, row ? JSON.parse(row.sess) : null);
    } catch (error) {
      callback(error);
    }
  }

  set(sid, sess, callback) {
    try {
      this.cleanStmt.run(Date.now());
      this.setStmt.run(sid, JSON.stringify(sess), getExpiry(sess));
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  destroy(sid, callback) {
    try {
      this.destroyStmt.run(sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  touch(sid, sess, callback) {
    try {
      this.touchStmt.run(getExpiry(sess), sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }
}

function getExpiry(sess) {
  if (sess?.cookie?.expires) {
    return new Date(sess.cookie.expires).getTime();
  }

  return Date.now() + 7 * 24 * 60 * 60 * 1000;
}
