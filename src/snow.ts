import { filmFrames } from "./data";
import { say } from "./language";

export const feature = () => say("Snow Express", "L’Express des neiges");
export const coats = [
  { name: () => say("Cherry", "Cerise"), color: "#bd2543", shadow: "#72153a", trim: "#ffe8bd" },
  { name: () => say("Spruce", "Épinette"), color: "#137263", shadow: "#134450", trim: "#ffcf80" },
  { name: () => say("Lilac", "Lilas"), color: "#9175cb", shadow: "#513878", trim: "#fff0ee" },
];

// An original, silent winter short. The lobby, auditorium and phone use the
// same frames. All movement is a function of the frame, including the snow.
export function project(c: CanvasRenderingContext2D, frame: number) {
  const f = frame / filmFrames;
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 360);
  const rect = (x:number,y:number,w:number,h:number,fill:string) => {
    c.fillStyle = fill;
    c.fillRect(x,y,w,h);
  };
  const dot = (x:number,y:number,r:number,fill:string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x,y,r,0,Math.PI*2);
    c.fill();
  };
  const sky = c.createLinearGradient(0,0,0,315);
  sky.addColorStop(0,"#101536");
  sky.addColorStop(.41,"#315680");
  sky.addColorStop(.76,"#e58c94");
  sky.addColorStop(1,"#ffdc9c");
  c.fillStyle = sky;
  c.fillRect(0,0,800,360);
  const moon = 660 - 75 * f;
  for (let r=104; r>60; r-=3) dot(moon,106,r,"#ffdb9a08");
  dot(moon,106,60,"#fff2cb");
  // Distant rooftops, the hill and the cross.
  c.fillStyle = "#354572";
  c.beginPath();
  c.moveTo(-30,256);
  for (let i=-30;i<=840;i+=6) {
    const h = (i + 110*f - 297)/165;
    c.lineTo(i,234 - 93*Math.exp(-h*h) - 3*Math.sin(i*7));
  }
  c.lineTo(840,360); c.lineTo(-30,360); c.fill();
  rect(296-110*f,113,3,31,"#fff1bc");
  rect(288-110*f,122,19,3,"#fff1bc");
  for (let i=0; i<28;i++) {
    const x = i*40 - 230*f;
    const y = 178 + (i * 37)%69;
    rect(x,y,39,120,"#212c53");
    rect(x,y,39,4,"#adbbd0");
    rect(x+8,y-13,6,14,"#212c53");
    for(let k=0;k<12;k++)
      rect(x+6+(k%3)*10, y+12+Math.floor(k/3)*15,6,8,
        (i*43+17*k)%9 < 4 ? "#ffc66b" : "#3d4b71");
  }
  const ink = "#0c1732", lit = "#ffe79a";
  rect(0,298,800,62,"#496181");
  for (let k=0;k<95;k++) {
    rect(((k*191+2*frame)%850)-40,300+(k*19)%60,7+(k%4)*5,2,k%3?"#8094ac":"#ffc98e");
  }
  for(let j=0;j<10;j++) {
    const x = j*144 - 460*f;
    rect(x,278,20,92,ink);
    rect(x+12,277,9,72,"#28385a");
    c.strokeStyle = ink; c.lineWidth=13; c.beginPath();
    c.arc(x+82,357,68,Math.PI,Math.PI*2); c.stroke();
  }
  rect(0,269,800,18,ink); rect(0,269,800,4,"#ece6d8");
  // The engine and three lit carriages cross the bridge.
  const head = -88 + 1490*f;
  for (let k=1;k<=3;k++) {
    const x = head-109-148*k;
    rect(x,216,144,43,"#ab373a");
    rect(x,213,144,8,ink);
    rect(x,211,144,3,"#f4efe6");
    rect(x,247,144,3,"#fabe74");
    rect(x,258,150,6,ink);
    for(let w=0;w<8;w++) {
      rect(x+7+17*w,226,12,15,lit);
      if ((w+k)%3) dot(x+12+17*w,238,3.8,ink);
    }
    for(const d of [16,29,113,126]) dot(x+d,263,6,ink);
  }
  const lamp = c.createLinearGradient(head,0,head+160,0);
  lamp.addColorStop(0,"#fff3aecc"); lamp.addColorStop(1,"#ffd99100");
  c.fillStyle = lamp; c.beginPath();
  c.moveTo(head-6,237);c.lineTo(head+160,206);c.lineTo(head+160,263);c.fill();
  rect(head-111,204,43,55,ink); rect(head-116,201,53,6,"#b43742");
  rect(head-101,212,22,17,lit); rect(head-75,226,76,33,ink);
  rect(head-25,207,14,30,ink);rect(head-30,205,24,6,ink);
  rect(head-109,248,111,5,"#cb4f39");
  dot(head,238,6,"#ffed9e");
  for(let k=0;k<4;k++) {
    dot(head-96+24*k,259,11,ink);
    dot(head-96+24*k,259,6,"#ba4840");
  }
  rect(head-97+Math.cos(frame)*5, 259+Math.sin(frame)*5,74,3,lit);
  for(let k=0;k<30;k++) {
    const age = (k*7+frame)%30;
    dot(head-18-age*9,203-2.6*age+Math.sin(k*10+f*4)*age*.44,
      5+age*1.13,"rgba(255,230,219,"+(.56-age*.018)+")");
  }
  for(let k=0;k<175;k++){
    const speed = 1+k%3;
    dot((1000+k*187-frame*speed)%836-10, (k*67+frame*speed*1.45)%366-3,
      speed*.72,"#fff6e2c4");
  }
  const fade = Math.min(1,Math.max(0,(f-.84)*12));
  if (fade) {
    c.globalAlpha = fade;
    rect(0,0,800,360,"#0c1632bb");
    c.font="italic bold 54px Georgia";
    c.textAlign="center";
    c.fillStyle="#fff1cd";
    c.fillText(say("The End", "Fin"),400,193);
  }
  c.restore();
}
