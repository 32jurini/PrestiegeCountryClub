const venues = {
 prestiege: ['Prestiege Clubhouse', 'Founders Gallery', '#37595e', ['royal','ocean','summit','misty','dunes','mesa']],
 breakwater: ['Breakwater Golf Club', 'Maritime Gallery', '#286679', ['ocean','royal','misty','summit','mesa','silverlake']],
 'marina-club': ['Marina City Golf Club', 'City Champions Gallery', '#435a7d', ['royal','ocean','juniper','dunes','mesa','silverlake']],
 palms: ['Palms Resort Club', 'Resort Gallery', '#577057', ['dunes','mesa','royal','misty','ocean','juniper']],
 'canyon-club': ['Juniper Canyon Club', 'Canyon Heritage Gallery', '#786052', ['juniper','mesa','dunes','summit','misty','silverlake']],
 'lake-club': ['Silverlake Lodge', 'Reservoir Gallery', '#395e68', ['silverlake','summit','misty','royal','ocean','juniper']]
};

export const clubs = Object.fromEntries(Object.entries(venues).map(
 ([id,[name,gallery,tone,courses]])=>[id,{id,name,gallery,tone,courses}]
));
