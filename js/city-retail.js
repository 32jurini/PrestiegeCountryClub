const departments=[
 ['TaylorMade',i=>i.brand==='TaylorMade'],
 ['Callaway',i=>i.brand==='Callaway'||i.id==='chrome-soft'],
 ['PING',i=>i.brand==='PING'],
 ['Bag House',i=>i.slot==='bag'],
 ['Nike',i=>i.brand==='Nike'],
 ['adidas',i=>i.brand==='adidas'],
 ['Club Studio',i=>!i.brand&&['driver','irons','wood','hybrid','wedge','putter'].includes(i.slot)],
 ['Club Supply',i=>(!i.brand||i.brand==='Titleist')&&['shirt','cap','ball'].includes(i.slot)],
];

export const retailStock = (name,catalog)=>{
 const department=departments.find(([label])=>label===name);
 return department?catalog.filter(item=>item.price&&department[1](item)):[];
};
