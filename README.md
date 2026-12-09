# startup

Divergent Threads is an interactive but simple visual novel where users can create their own characters and experience stories based on their choices and character statistics. Users can customise their character, play through different scenarios and reach alternate endings, save their progress, and eventually join friends in shared story experiences.

### Elevator Pitch

Imagine being able to create your own protagonist and experience life as the main character. Divergent Threads is an interactive storytelling application where users create customisable characters and play through scenarios where their choices, morals, and stats alter the story. Players will be able to explore different outcomes, save their progress, and invite friends into shared games where everyone's decisions influence the same story. Instead of just sitting back watching a show, this game lets you become part of the story.

### Design
![Design](IMG_8645.jpg)

Here is a sequence diagram that shows how people would interact with the backend to make shared story choices.

```mermaid
sequenceDiagram
    actor user
    actor friend
    user->>Server: create account
    Server -->>user: account created
    user ->>Server: create character
    Server -->>user: character saved
    user ->>Server: start story
    Server -->>user: story + character data
    user ->>Server: make choice
    Server -->>user: next scenario
    user ->> Server: save progress
    Server -->>user: progress saved
    friend ->>Server: join user's game
    Server -->>friend: game data
    user ->>Server: make choice
    Server -->>friend: user's choice
    friend ->>Server: make choice
    Server -->>user: friend's choice
```

### Key features
- secure login over HTTPS
- simple character customisation
- display of story choices
- ability to select choice
- users can save their progress
- users can choose which story chapters to play (progress is saved)

### Technologies
I will use the required technologies as follows:
- **HTML** : use HTML structure for login page, character creation, story pages, and game interface
- **CSS** : for styling the application, making sure it looks consistent for different screen sizes, uses appropriate amount of whitespace, and colour choice/contrast.
- **React** : used for login, character creation choices
- **Service** : provide backend service with endpoints for:
    - registering and logging in users
    - creating and retrieving characters
    - retrieving stories and chapters
    - submitting story choices
    - saving and retrieving game progress
    - creating and joining multiplayer games
    - third party API: https://www.7timer.info/doc.php?lang=en for game menu screen, uses user location to change page background according to weather.
- **DB/Login** : store user data and choices in MongoDB (character stats, login details, story choices)
- **WebSocket** : allow players in same game to receive real-time updates when another player makes a choice or when the shared story changes

## Specification Deliverable
For this deliverable I did the following.
- [x] I completed the prerequisites for this deliverable (Git commit requirement)
- [x] Proper use of Markdown
- [x] A concise and compelling elevator pitch
- [x] Description of key features
- [x] Description of how you will use each technology
- [x] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Rented EC2 server** - Got a t3.nano.
- [x] **Leased domain name** - webprogramming260.click
- [x] **Server accessible** from my domain: [https://startup.webprogramming260.click](https://startup.webprogramming260.click)

## HTML deliverable

For this deliverable I built out the structure of my application using HTML.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **HTML pages** - Four HTML pages: loading screen, login page, character creation, and main menu
- [x] **Proper HTML element usage** - used HTML tags
- [x] **Links** - loading screen --> login --> character creation --> main menu (links back to all pages).
- [x] **Text** - text describing where things will go and what each section is for.
- [x] **3rd party API placeholder** - Placeholder for calls to 7timer.
- [x] **Images** - added placeholder for character image
- [x] **DB/Login** - Input box and submit button for login and signup.
- [x] **WebSocket** - text describing where realtime communication will go (friends/multiplayer section).

## 🚀 CSS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Visually appealing colors and layout. No overflowing elements.**
- [x] **Use of a CSS framework**
- [x] **All visual elements styled using CSS**
- [x] **Responsive to window resizing using flexbox and/or grid display**
- [x] **Use of a imported font** - used Poppins sans serif
- [x] **Use of different types of selectors including element, class, ID, and pseudo selectors**

## React Phase 1: Routing deliverable

For this deliverable I used JavaScript and React so that the application completely works for a single user. I also added placeholders for future technology.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits): https://simon.webprogramming260.click 
- [x] **Bundled using Vite**
- [x] **Components** - I have five components: The app, loading screen, login, character creation, and main menu.
- [x] **React Router**

## React Phase 2: Reactivity deliverable

For this deliverable I used JavaScript and React so that the application completely works for a single user. I also added placeholders for future technology.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **All functionality implemented or mocked out**
- [x] **Hooks** - Used `useState` and `useEffect` on the login, character, story, friends, and menu.

## Service deliverable

For this deliverable I added backend endpoints that receives votes and returns the voting totals.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Node.js/Express HTTP service** - done!
- [x] **Static middleware for frontend** - done!
- [x] **Calls to third party endpoints** - done: uses 7Timer API
- [x] **Backend service endpoints** - placeholders for login that stores the current user on the server
- [x] **Frontend calls service endpoints** - I did this using the fetch function
- [x] **Supports registration, login, logout, and restricted endpoint**
- [x] **Uses BCrypt to hash passwords** - found in index.js

## DB/Login deliverable

For this deliverable I associate the votes with the logged in user. I stored the votes in the database.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Stores data in MongoDB** - Stores both user and their characters. See database.js
- [x] **Use MongoDB to store credentials** - Stores user and credentials. See database.js

## WebSocket deliverable

For this deliverable I used webSocket to update the votes on the frontend in realtime.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Backend listens for WebSocket connection**
- [x] **Frontend makes WebSocket connection**
- [x] **Data sent over WebSocket connection**
- [x] **WebSocket data displayed** - shared story mode and multiplayer rooms