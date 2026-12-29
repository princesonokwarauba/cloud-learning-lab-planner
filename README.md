# Cloud Learning Lab Planner

A practical AWS learning companion for organizing hands-on exercises, tracking progress, checking knowledge, and remembering resource cleanup.

Built with React and Vite, and deployed using AWS Amplify Hosting.

## 🌍 Live Application

https://cloud-learning-lab-planner.amplify.app/

## 📖 About the Project

Learning AWS involves more than understanding cloud concepts. Hands-on practice is essential, but keeping track of completed exercises, remembering important concepts, and cleaning up resources afterward can become challenging.

I developed Cloud Learning Lab Planner as part of the AWS Amplify Hackathon to bring these activities together in one simple application.

The goal is to help AWS learners organize their practical learning journey while encouraging good habits around security, progress tracking, and cloud cost awareness.

## ✨ Features

### 📊 Learning Progress Dashboard

    - Track completed AWS exercises.
    - View overall completion percentage.
    - Monitor progress across different AWS services.
    - Reset learning progress when needed.

### 🧪 AWS Hands-on Exercises

The application includes eight exercises across four AWS services:

    Amazon EC2: Compute and virtual server fundamentals.
    Amazon S3: Object storage concepts and practical exercises.
    AWS Lambda: Serverless computing.
    Amazon VPC: Cloud networking fundamentals.

Exercises include practical learning activities and supporting guidance.

Users can filter exercises by AWS service and difficulty level.

### 🧠 Knowledge Checks

Interactive quizzes help learners reinforce important AWS concepts.

Features include:

    - Multiple-choice questions.
    - Immediate answer feedback.
    - Explanations of correct answers.
    - Saved quiz results after refreshing the browser.

### 🧹 Resource Cleanup Checklists

Cloud resources can generate charges when they are left running unnecessarily.

The application includes cleanup checklists to encourage learners to verify that resources created during exercises have been properly handled.

Important: The checklists are tracking tools. They do not automatically stop, terminate, or delete AWS resources.

### 💾 Local Progress Saving

The application uses browser 'localStorage' to remember:

    - Completed exercises.
    - Knowledge Check answers.
    - Cleanup checklist selections.

Progress remains available after refreshing the page.

No account registration is required.

## 🛠️ Technologies Used

Technology 	Purpose
React 	User interface
JavaScript 	Application logic
Vite 	Development and production builds
CSS 	Application styling
Browser localStorage 	Local progress persistence
Git and GitHub 	Version control and source code hosting
AWS Amplify Hosting 	Deployment and public website hosting

## 🏗️ Application Architecture

Cloud Learning Lab Planner uses a lightweight, frontend-focused architecture.

GitHub repository → AWS Amplify build and deployment → React application → Browser localStorage

The application is built from the GitHub repository using AWS Amplify.

Once deployed, users access the website through a public HTTPS address.

Learning progress is stored in each user's browser rather than in a cloud database.

This approach keeps the application relatively simple and avoids the need for a dedicated backend.

## 🚀 Getting Started

### Prerequisites

To run the application locally, you need:

   - Node.js
   - npm
   - Git

### 1. Clone the repository

git clone https://github.com/princesonokwarauba/cloud-learning-lab-planner.git

### 2. Navigate to the project directory

cd cloud-learning-lab-planner

### 3. Install dependencies

npm ci

### 4. Start the development server

npm run dev

Open the local URL displayed in your terminal.

### 5. Create a production build

npm run build

Vite generates the production files in the dist directory.

## ☁️ Deployment with AWS Amplify

The application is deployed through AWS Amplify Hosting using GitHub integration.

The deployment configuration uses:
Setting 	Value
Repository 	princesonokwarauba/cloud-learning-lab-planner
Branch 	main
Framework 	Vite
Install command 	npm ci
Build command 	npm run build
Output directory 	dist

AWS Amplify builds and deploys the application from the connected GitHub repository.

The production website is available at:

https://cloud-learning-lab-planner.amplify.app

## ✅ Testing

The deployed application has been manually tested for:

    - Successful website loading.
    - Exercise completion and progress updates.
    - Persistence of exercise progress after refreshing.
    - Knowledge Check functionality and answer persistence.
    - Cleanup checklist functionality and persistence.
    - Website accessibility from a mobile device.

## ⚠️ Current Limitations

### Device-specific progress

Learning progress is stored in browser localStorage.

This means progress does not automatically synchronize between computers, phones, or different browsers.

### Navigation after refreshing

Refreshing the application may return users to the initial dashboard view.

Saved exercise progress, quiz answers, and cleanup selections remain available, but users may need to navigate back to the section they were viewing.

### No automatic AWS resource cleanup

The application provides cleanup guidance and tracking, but does not directly manage AWS resources.

Users remain responsible for checking and cleaning up resources in their AWS accounts.

### 🔮 Possible Future Improvements

Future enhancements could include:

    - User authentication with Amazon Cognito.
    - Cross-device progress synchronization.
    - Cloud-based progress storage.
    - Additional AWS learning exercises.
    - More quizzes and learning resources.
    - Improved navigation persistence.

These are potential enhancements and are not part of the current implementation.

## 🎯 Why I Built This

As I continue developing my AWS knowledge through practical exercises, I have seen how important it is to combine learning with good operational habits.

Completing an exercise is valuable, but understanding what happened, checking the concepts learned, and cleaning up resources are equally important.

Cloud Learning Lab Planner brings these activities into one place.

The project also gave me an opportunity to build a React application, manage its source code with GitHub, and deploy it using AWS Amplify.