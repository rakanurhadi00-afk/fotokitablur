const video = document.getElementById("video");
const statusText = document.getElementById("status");

navigator.mediaDevices.getUserMedia({
    video:{
        facingMode:"environment"
    }
}).then(stream=>{
    video.srcObject = stream;
});

function fingerUp(hand,id){

    const tip=[4,8,12,16,20];
    const pip=[3,6,10,14,18];

    if(id===0){
        return hand.landmarks[4].x < hand.landmarks[3].x;
    }else{
        return hand.landmarks[tip[id]].y < hand.landmarks[pip[id]].y;
    }

}

const hands = new Hands({
    locateFile:(file)=>{
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands:1,
    modelComplexity:1,
    minDetectionConfidence:0.7,
    minTrackingConfidence:0.7
});

hands.onResults(results=>{

    if(results.multiHandLandmarks.length>0){

        const hand={
            landmarks:results.multiHandLandmarks[0]
        };

        let count=0;

        for(let i=0;i<5;i++){
            if(fingerUp(hand,i)){
                count++;
            }
        }

        if(count===2){
            video.style.filter="blur(18px)";
            statusText.innerHTML="✅ 2 Jari Terdeteksi";
        }else{
            video.style.filter="blur(0px)";
            statusText.innerHTML="👋 Jari Terdeteksi : "+count;
        }

    }else{

        video.style.filter="blur(0px)";
        statusText.innerHTML="Tidak Ada Tangan";

    }

});

const camera = new Camera(video,{
    onFrame:async()=>{
        await hands.send({image:video});
    },
    width:1280,
    height:720
});

camera.start();