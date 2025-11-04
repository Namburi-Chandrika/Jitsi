## 📹 Digital Classroom Hub: React Jitsi Integration

A robust, tabbed web application for live video teaching and recorded content management, built with **React** and powered by the **Jitsi Meet External API**. This component allows for seamless embedding and control of Jitsi video conferencing sessions.

### ✨ Key Features

  * **Live Class Tab:** Dedicated interface to start or join Jitsi meetings.
  * **Dynamic Room Creation:** Generates a unique room name on load, or accepts user input.
  * **Jitsi External API:** Uses the `JitsiMeetExternalAPI` for direct control over the video component (start, dispose, event listening).
  * **Controlled Lifecycle:** Proper cleanup of the Jitsi instance using `useEffect` and `useRef` to prevent memory leaks.
  * **Custom Jitsi Config:** Overrides default Jitsi settings to pre-configure features like the toolbar buttons and disable the pre-join page.
  * **Video Library Tab:** A mock interface demonstrating where recorded or uploaded videos would be managed.

-----

## 🛠️ Technology Stack

  * **Frontend:** React (Hooks: `useState`, `useEffect`, `useRef`, `useCallback`)
  * **Video Conferencing:** Jitsi Meet External API (`meet.jit.si`)
  * **Styling:** Assumes **Tailwind CSS** or a similar utility-first framework for the provided class names (e.g., `flex-grow`, `shadow-lg`, `bg-emerald-500`).
  * **Icons:** `lucide-react` (specifically the `<Video />` icon).

-----

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your machine:

  * **Node.js** (LTS version recommended)
  * **npm** or **yarn**
  * A standard React project setup (e.g., created with Create React App or Vite) and **Tailwind CSS configured** if you want the styles to render correctly.

-----

## 🚀 Installation and Setup

### 1\. Project Setup

If you don't have a React project yet, set one up:

```bash
npx create-react-app digital-classroom-hub --template cra-template-pwa
cd digital-classroom-hub
```

### 2\. Install Dependencies

Install the required icon package:

```bash
npm install lucide-react
# or
yarn add lucide-react
```

### 3\. Jitsi API Script Inclusion (Crucial Step\!)

The provided code relies on the **Jitsi Meet External API** script being loaded globally. You **must** add the following `<script>` tag to your project's main HTML file (usually **`public/index.html`**):

```html
<head>
  <script src='https://meet.jit.si/external_api.js'></script>
</head>
```

### 4\. Integrate the Code

Copy the provided `App.js` code into your project's `src/App.js` file.

-----

## ▶️ How to Run the Application

Start the application in development mode:

```bash
npm start
# or
yarn start
```

This command runs the app in the development mode.  
Open your browser and navigate to **[http://localhost:3000](https://www.google.com/search?q=http://localhost:3000)** to view the application.

### Usage Instructions

1.  **Home Screen:** The app loads on the **Live Class** tab. An auto-generated unique room name will appear in the input field.
2.  **Start Meeting:** You can change the room name or use the generated one. Click the **"Join/Start Class"** button.
3.  **Video Load:** The Jitsi video conference will load directly inside the designated area (`jitsi-container`), using the `meet.jit.si` server.
4.  **Cleanup:** When you navigate away (or hypothetically, if an external "End Class" button called `disposeMeeting`), the Jitsi API instance is properly shut down and the container resets.
5.  **Video Library:** Click the **Video Library** tab to see a mock-up of where your recorded classes (which Jitsi can save to an external service) would be managed.

-----

## 💻 Code Structure & Explanation

The application logic is self-contained within the `App` component.

  * **Constants:** `JITSI_HOST` (`meet.jit.si`) and `JITSI_CONTAINER_ID` (`jitsi-container`) define the service and the embed target.
  * **`jitsiApiRef`:** A **React Ref** that holds the instance of the `JitsiMeetExternalAPI` object, crucial for calling methods like `dispose()`.
  * **`useEffect` (Cleanup):** The return function of the main `useEffect` hook ensures `jitsiApiRef.current.dispose()` is called when the component unmounts, preventing resource leaks.
  * **`disposeMeeting` (Callback):** A function to explicitly shut down and clean up the Jitsi instance and manually reset the container DOM, which is called before starting a new meeting and on component unmount.
  * **`startMeeting`:** The core function that:
    1.  Calls `disposeMeeting()` to clean up any existing meeting.
    2.  Creates the **`options`** object, which contains the `roomName`, the target `parentNode`, and crucial Jitsi configuration overrides (`configOverwrite`).
    3.  Initializes the API: `new JitsiMeetExternalAPI(JITSI_HOST, options)`.
    4.  Attaches an **Event Listener** (`readyToClose`) to handle when the user clicks the "Hang Up" button within the Jitsi frame.

-----

## 🛑 Important Note on Jitsi API

This code relies on the existence of the global object **`JitsiMeetExternalAPI`**. If you receive the error **"Error: Jitsi Meet External API script not loaded..."**, double-check that you have added the `<script>` tag to your `public/index.html` file as described in **Step 3 of the Installation**.
