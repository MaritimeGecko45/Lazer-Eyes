/*
 * 👋 ml5.js MoveNet Eye Laser Example
 * Only the first person in frame shoots lasers.
 * Heads are drawn for all detected people.
 * Second person's head rapidly changes colors.
 */

let video;
let bodyPose;
let poses = [];

function preload() {
  bodyPose = ml5.bodyPose();
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();
  bodyPose.detectStart(video, gotPoses);
}

function draw() {
  background(255, 204, 0);

  // Draw heads for all people
  for (let i = 0; i < poses.length; i++) {
    let pose = poses[i];
    let leftEye = pose.keypoints.find(k => k.name === "left_eye");
    let rightEye = pose.keypoints.find(k => k.name === "right_eye");

    if (leftEye && rightEye && leftEye.confidence > 0.5 && rightEye.confidence > 0.5) {
      let headX = (leftEye.x + rightEye.x) / 2;
      let headY = (leftEye.y + rightEye.y) / 2;
      let headSize = dist(leftEye.x, leftEye.y, rightEye.x, rightEye.y) * 2;

      if (i === 1) {
        // Second person's head rapidly changes colors
        fill(random(255), random(255), random(255), 200);
      } else {
        fill(0, 0, 0 ); // semi-transparent blue
      }

      noStroke();
      ellipse(headX, headY, headSize, headSize);
    }
  }

  // Only first person shoots lasers
  if (poses.length > 0) {
    let pose = poses[0];
    let leftEye = pose.keypoints.find(k => k.name === "left_eye");
    let rightEye = pose.keypoints.find(k => k.name === "right_eye");

    if (leftEye && rightEye && leftEye.confidence > 0.5 && rightEye.confidence > 0.5) {
      let targetX = mouseX;
      let targetY = mouseY;

      // Aim lasers at second person's head if present
      if (poses.length > 1) {
        let other = poses[1];
        let otherLeft = other.keypoints.find(k => k.name === "left_eye");
        let otherRight = other.keypoints.find(k => k.name === "right_eye");
        if (otherLeft && otherRight) {
          targetX = (otherLeft.x + otherRight.x) / 2;
          targetY = (otherLeft.y + otherRight.y) / 2;
        }
      }

      // Lasers (steady, no breathing)
      stroke(255, 0, 0, 255); // solid red core
      strokeWeight(6);
      line(leftEye.x, leftEye.y, targetX, targetY);
      line(rightEye.x, rightEye.y, targetX, targetY);

      stroke(255, 100, 100, 150); // red glow
      strokeWeight(12);
      line(leftEye.x, leftEye.y, targetX, targetY);
      line(rightEye.x, rightEye.y, targetX, targetY);
    }
  }
}

function gotPoses(results) {
  poses = results;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  video.size(width, height);
}
