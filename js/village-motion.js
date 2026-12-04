export function driveStep(speed,steering,throttle,turn,brake,grass,maxSpeed,dt){
 const damp=(a,b,rate)=>b+(a-b)*Math.exp(-rate*dt);
 const limit=grass?Math.min(7,maxSpeed):maxSpeed;
 if(brake)speed=damp(speed,0,8);
 else if(throttle){
  if(speed*throttle<0)speed+=throttle*Math.min(Math.abs(speed),13*dt);
  else if(Math.abs(speed)<(throttle>0?limit:4.5))speed+=throttle*(grass?3.2:6)*dt;
 }else speed=damp(speed,0,grass?1.9:.72);
 if(speed>limit)speed=damp(speed,limit,grass?3:6);
 if(speed< -4.5)speed=damp(speed,-4.5,6);
 if(Math.abs(speed)<.035)speed=0;
 steering=damp(steering,turn*(grass?.35:.54)/(1+Math.abs(speed)*.075),6.5);
 return {speed,steering,yawDelta:speed===0?0:-speed*Math.tan(steering)*dt/2.81};
}
