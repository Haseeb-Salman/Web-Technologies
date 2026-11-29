const {app,BrowserWindow,dialog}=require("electron");
const {spawn}=require("child_process");const path=require("path");const http=require("http");
let server,win;
function waitForServer(url,tries=60){return new Promise((resolve,reject)=>{let n=0;const ping=()=>{http.get(url,r=>{r.resume();if(r.statusCode===200)resolve();else again()}).on("error",again)};const again=()=>{if(++n>=tries)return reject(new Error("Local server did not start. Check MongoDB and your .env file."));setTimeout(ping,500)};ping()})}
async function createWindow(){
 server=spawn(process.platform==="win32"?"node":"node",[path.join(__dirname,"..","server.js")],{cwd:path.join(__dirname,".."),env:process.env,stdio:"ignore",windowsHide:true});
 try{await waitForServer("http://127.0.0.1:"+(process.env.PORT||5000)+"/api/health")}catch(e){dialog.showErrorBox("Library Pro could not start",e.message+"\n\nMake sure MongoDB is running and .env is configured.");app.quit();return}
 win=new BrowserWindow({width:1440,height:920,minWidth:980,minHeight:680,backgroundColor:"#f4f7fb",title:"Library Pro",autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.loadURL("http://127.0.0.1:"+(process.env.PORT||5000));
 win.on("closed",()=>win=null);
}
app.whenReady().then(createWindow);
app.on("window-all-closed",()=>{if(server)server.kill();if(process.platform!=="darwin")app.quit()});
app.on("before-quit",()=>{if(server)server.kill()});
