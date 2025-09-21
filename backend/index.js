const express = require('express');
const app = express();
app.use(express.json());

app.get('/api/health', (req,res)=> res.json({ status: 'ok', env: process.env.NODE_ENV || 'dev' }));
app.get('/api/hello', (req,res)=> res.json({ msg: 'Hello from backend!' }));

// sample route to exercise tests
app.get('/api/sample', (req,res)=> res.json({ data: [1,2,3], info: 'sample' }));

if(require.main === module){
  const port = process.env.PORT || 5000;
  app.listen(port, ()=> console.log('API listening on', port));
}
module.exports = app;
