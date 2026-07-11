// ===============================
// Hand Gesture Scroll - Part 1
// Camera + MediaPipe Initialization
// ===============================


const video = document.getElementById("webcam");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const status = document.getElementById("status");

let handLandmarker;


// Scrolling variables
let previousY = null;
let smoothY = null;

const scrollSensitivity = 2500;


// Start webcam
async function startCamera() {

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });


        video.srcObject = stream;


        await new Promise((resolve) => {

            video.onloadedmetadata = () => {

                resolve();

            };

        });


        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;


        status.innerText = "Camera ready";


        initializeHandTracking();


    } catch(error) {

        console.error(error);

        status.innerText =
        "Camera permission denied";

    }

}



// Load MediaPipe model

async function initializeHandTracking() {


    status.innerText =
    "Loading hand model...";


    const vision =
    await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );


    handLandmarker =
    await HandLandmarker.createFromOptions(
        vision,
        {

            baseOptions: {

                modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"

            },


            runningMode: "VIDEO",

            numHands: 1

        }
    );


    status.innerText =
    "Hand tracking active";


    detectHands();

}




// Main detection loop
async function detectHands() {


    if(!handLandmarker) {
        return;
    }


    const result =
    handLandmarker.detectForVideo(
        video,
        performance.now()
    );


    if(result.landmarks.length > 0) {


        status.innerText =
        "Hand detected";


        const hand = result.landmarks[0];


        drawHand(hand);


        // Get wrist and pointer finger position
        const wristY = hand[0].y;
        const pointerFingerY = hand[8].y;  // Pointer finger tip (landmark 8)


        // Calculate pointing direction (positive = pointing down)
        const pointingDirection = pointerFingerY - wristY;


        // Smooth movement
        if(smoothY === null) {

            smoothY = pointingDirection;

        }


        smoothY =
        smoothY * 0.8 +
        pointingDirection * 0.2;



        if(previousY !== null) {


            const movement =
            smoothY - previousY;



            // Ignore tiny movements
            if(Math.abs(movement) > 0.005) {


                window.scrollBy(
                    0,
                    movement * scrollSensitivity
                );


                status.innerText =
                "Scrolling";

            }

        }


        previousY = smoothY;



    } else {


        status.innerText =
        "Show your hand";


        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        previousY = null;
        smoothY = null;

    }


    requestAnimationFrame(
        detectHands
    );

}



// Draw hand points

function drawHand(landmarks) {


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    for(const point of landmarks) {


        ctx.beginPath();


        ctx.arc(

            point.x * canvas.width,

            point.y * canvas.height,

            6,

            0,

            2 * Math.PI

        );


        ctx.fillStyle = "lime";

        ctx.fill();


    }

}



// Start everything

startCamera();