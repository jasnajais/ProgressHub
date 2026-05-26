const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

let users = [];
let tasks = [];
let attendances = [];
let reports = [];

// Initialize DB table
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS data_store (key TEXT PRIMARY KEY, value TEXT)");
});

const loadFromDB = () => {
  return new Promise((resolve, reject) => {
    db.all("SELECT key, value FROM data_store", [], (err, rows) => {
      if (err) return reject(err);
      rows.forEach(row => {
        if (row.key === 'users') { users.length = 0; users.push(...JSON.parse(row.value || '[]')); }
        if (row.key === 'tasks') { tasks.length = 0; tasks.push(...JSON.parse(row.value || '[]')); }
        if (row.key === 'attendances') { attendances.length = 0; attendances.push(...JSON.parse(row.value || '[]')); }
        if (row.key === 'reports') { reports.length = 0; reports.push(...JSON.parse(row.value || '[]')); }
      });
      resolve();
    });
  });
};

const persistStore = (key, dataArray) => {
  db.run("INSERT OR REPLACE INTO data_store (key, value) VALUES (?, ?)", [key, JSON.stringify(dataArray)]);
};

const getStoreKey = (storeArray) => {
  if (storeArray === users) return 'users';
  if (storeArray === tasks) return 'tasks';
  if (storeArray === attendances) return 'attendances';
  if (storeArray === reports) return 'reports';
  return 'unknown';
};

const generateId = () => Math.random().toString(36).substr(2, 9);

class MockQuery {
  constructor(data, store) {
    this.data = data;
    this.store = store;
  }
  
  select(fields) {
    if (fields === '-password') {
      if (Array.isArray(this.data)) {
        this.data = this.data.map(item => {
          const copy = { ...item };
          delete copy.password;
          return copy;
        });
      } else if (this.data) {
        delete this.data.password;
      }
    }
    return this;
  }
  
  populate(field, selectOptions) {
    let targetStore = null;
    if (field === 'assignedTo' || field === 'assignedBy' || field === 'employee') {
      targetStore = users;
    }
    
    if (Array.isArray(this.data) && targetStore) {
      this.data = this.data.map(item => {
        if (item[field]) {
          const found = targetStore.find(t => t._id.toString() === item[field].toString());
          if (found) {
            const populated = { ...found };
            if (selectOptions) {
                // simple handle '-password' or selected fields, ignore for now to keep simple
                delete populated.password;
            }
            item[field] = populated;
          }
        }
        return item;
      });
    } else if (this.data && targetStore) {
      if (this.data[field]) {
        const found = targetStore.find(t => t._id.toString() === this.data[field].toString());
        if (found) {
            const populated = { ...found };
            if (selectOptions) {
                delete populated.password;
            }
            this.data[field] = populated;
        }
      }
    }
    return this;
  }
  
  sort(options) {
    if (Array.isArray(this.data)) {
      this.data.sort((a, b) => {
        // Simple sort by createdAt
        if (options && options.createdAt === -1) {
           return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return 0;
      });
    }
    return this;
  }
  
  then(resolve, reject) {
    return Promise.resolve(this.data).then(resolve, reject);
  }
}

class MockModel {
  constructor(storeArray) {
    this.store = storeArray;
  }
  
  find(query = {}) {
    let result = this.store.filter(item => {
      let match = true;
      for (let key in query) {
        if (item[key] !== query[key]) match = false;
      }
      return match;
    });
    // Return deep copy so updates don't immediately affect store
    return new MockQuery(JSON.parse(JSON.stringify(result)), this.store);
  }
  
  findOne(query = {}) {
    let result = this.store.find(item => {
      let match = true;
      for (let key in query) {
        if (item[key] !== query[key]) match = false;
      }
      return match;
    });
    return new MockQuery(result ? JSON.parse(JSON.stringify(result)) : null, this.store);
  }
  
  findById(id) {
    let result = this.store.find(item => item._id === id);
    return new MockQuery(result ? JSON.parse(JSON.stringify(result)) : null, this.store);
  }
  
  exists(query = {}) {
    let result = this.store.find(item => {
      let match = true;
      for (let key in query) {
        if (item[key] !== query[key]) match = false;
      }
      return match;
    });
    return Promise.resolve(!!result);
  }
  
  async create(data) {
    const newItem = {
      _id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    
    // Quick handle for pre-save hook for User passwords
    if (newItem.password) {
        const salt = await bcrypt.genSalt(10);
        newItem.password = await bcrypt.hash(newItem.password, salt);
    }
    
    this.store.push(newItem);
    persistStore(getStoreKey(this.store), this.store);
    
    const returnedItem = JSON.parse(JSON.stringify(newItem));
    returnedItem.matchPassword = async function(enteredPassword) {
        return await bcrypt.compare(enteredPassword, this.password);
    };
    this._addSaveMethod(returnedItem);
    
    return returnedItem;
  }
  
  deleteOne(query) {
    let index = this.store.findIndex(item => item._id === query._id);
    if (index !== -1) {
      this.store.splice(index, 1);
      persistStore(getStoreKey(this.store), this.store);
    }
    return Promise.resolve({ deletedCount: index !== -1 ? 1 : 0 });
  }

  deleteMany(query) {
    // simplified
    return Promise.resolve({ deletedCount: 0 });
  }
  
  _addSaveMethod(doc) {
    doc.save = async () => {
       const index = this.store.findIndex(item => item._id === doc._id);
       if (index !== -1) {
           doc.updatedAt = new Date().toISOString();
           
           // Simple hash if password changed in memory, wait this is complex without tracking modified
           // We will assume in update controller it hashes or here. Wait, employee controller hashes on create, updates password directly?
           // Actually updateEmployee in controller handles hashing? No, "employee.password = password; // pre-save hook will hash it"
           // So let's intercept password string lengths. If it's not a hash...
           if (doc.password && !doc.password.startsWith('$2a$')) {
                const salt = await bcrypt.genSalt(10);
                doc.password = await bcrypt.hash(doc.password, salt);
           }
           
           this.store[index] = { ...doc }; 
           persistStore(getStoreKey(this.store), this.store);
           delete this.store[index].save;
           delete this.store[index].matchPassword;
       }
       return doc;
    };
  }
}

const UserMock = new MockModel(users);
// Ensure find/findById append matchPassword/save
const originalUserFindOne = UserMock.findOne.bind(UserMock);
UserMock.findOne = (query) => {
    const q = originalUserFindOne(query);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) {
                UserMock._addSaveMethod(res);
                res.matchPassword = async function(enteredPassword) {
                    return await bcrypt.compare(enteredPassword, this.password);
                };
            }
            return resolve(res);
        }, reject);
    };
    return q;
};
const originalUserFindById = UserMock.findById.bind(UserMock);
UserMock.findById = (id) => {
    const q = originalUserFindById(id);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) {
                UserMock._addSaveMethod(res);
                res.matchPassword = async function(enteredPassword) {
                    return await bcrypt.compare(enteredPassword, this.password);
                };
            }
            return resolve(res);
        }, reject);
    };
    return q;
};


const TaskMock = new MockModel(tasks);
const originalTaskFindById = TaskMock.findById.bind(TaskMock);
TaskMock.findById = (id) => {
    const q = originalTaskFindById(id);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) { TaskMock._addSaveMethod(res); }
            return resolve(res);
        }, reject);
    };
    return q;
};


const AttendanceMock = new MockModel(attendances);
const originalAttendanceFindById = AttendanceMock.findById.bind(AttendanceMock);
AttendanceMock.findById = (id) => {
    const q = originalAttendanceFindById(id);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) { AttendanceMock._addSaveMethod(res); }
            return resolve(res);
        }, reject);
    };
    return q;
};
const originalAttendanceFindOne = AttendanceMock.findOne.bind(AttendanceMock);
AttendanceMock.findOne = (query) => {
    const q = originalAttendanceFindOne(query);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) { AttendanceMock._addSaveMethod(res); }
            return resolve(res);
        }, reject);
    };
    return q;
};


const ReportMock = new MockModel(reports);
const originalReportFindById = ReportMock.findById.bind(ReportMock);
ReportMock.findById = (id) => {
    const q = originalReportFindById(id);
    const origThen = q.then;
    q.then = function(resolve, reject) {
        return origThen.call(this, (res) => {
            if (res) { ReportMock._addSaveMethod(res); }
            return resolve(res);
        }, reject);
    };
    return q;
};


module.exports = { UserMock, TaskMock, AttendanceMock, ReportMock, loadFromDB };