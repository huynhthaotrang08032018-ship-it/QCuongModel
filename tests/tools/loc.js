function airSpace(u,v,h){return [71.31579+u*.809017-v*.587785,h,-81.57895+u*.587785+v*.809017]}
const airViews={
 flyh1:[airSpace(-12,-55,62),airSpace(-10.2,64.9865,5.7993),22.86736,10.45],
 flyroof:[airSpace(17,19,48),airSpace(15,70,23.2),24.4,10.45],
 flydeck:[airSpace(-5,-20,29),airSpace(-5,33,5.2),35,10.45],
 flyb6:[airSpace(-34,-2,45),airSpace(-48,54,9),36.4,10.45],
 flytt:[[14,35,-89],[9.74,7,-44.47],32,10.45],
 flymap:[airSpace(-8,48,146),airSpace(-8,50,0),33.3,12.2],
 flyseat:[airSpace(-5,7.3,1.79),airSpace(-5,30,5),47.5,10.45],
 flylobby:[airSpace(6.2,22,1.83),airSpace(6.2,35,4.5),63,12.1]
};

const addedViews={"h1nguoc": [[-33.348493, 86.6, -60.919131], [30.63863, 11.6, -39.58], 36.8, 10.45], "h1san": [[-63.255819, 109.090375, -70.996134], [31.217013, 12.75, -35.72], 24.92, 10.45]};
for(const [k,[p,t,f,h]] of Object.entries(addedViews))if(!V[k]){V[k]=[p,t];viewHours[k]=h;h3Lens[k]=f}
