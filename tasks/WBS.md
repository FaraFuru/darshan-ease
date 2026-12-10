# Work Breakdown Structure

## Milestones

### Milestone 1: Project Setup and Configuration
- **Status:** done
- **Priority:** medium
- **Due:** N/A

1. Install required tools and software: 
Node.js. 
MongoDB. 
Create-react-app. 


2. Create project folders and files: 
Client folders. 
Server folders. 

3. Install Packages: 
 Frontend npm Packages
Axios.
React-Router –dom.
Bootstrap.
React-Bootstrap.
React-icons.
 Backend npm Packages
Express.
Mongoose.
Cors.


#### Tasks
- [x] **Requirement Analysis & Documentation** (done) — high priority
- [x] **Environment Setup** (done) — high priority

### Milestone 2: Backend Development
- **Status:** done
- **Priority:** medium
- **Due:** N/A

Setup express server
Create index.js file in the server (backend folder).
Create a .env file and define port number to access it globally.
Configure the server by adding cors, body-parser.

User Authentication: 
Create routes and middleware for user registration, login, and logout. 
Set up authentication middleware to protect routes that require user authentication. 

Define API Routes: 
Create separate route files for different API functionalities such as users orders, and authentication.
Define the necessary routes for listing products, handling user registration and  login,managing orders, etc.
Implement route handlers using Express.js to handle requests and interact with the database.

Implement Data Models: 
Define Mongoose schemas for the different data entities like products, users,  and orders. 
Create corresponding Mongoose models to interact with the MongoDB database.
Implement CRUD operations (Create, Read, Update, Delete) for each model to perform database operations. 

 User Authentication: 
Create routes and middleware for user registration, login, and logout. 
Set up authentication middleware to protect routes that require user authentication. 

Error Handling:
• Implement error handling middleware to catch and handle any errors that occur during the API requests. 
• Return appropriate error responses with relevant error messages and HTTP status codes.


#### Tasks
- [x] **User Authentication Module** (done) — high priority
- [x] **Booking Logic Implementation** (done) — high priority
- [x] **Admin API Development** (done) — medium priority

### Milestone 3: Database Integration
- **Status:** done
- **Priority:** medium
- **Due:** N/A

1. Configure MongoDB: 
Install Mongoose. 
Create database connection. 
Create Schemas & Models. 
2. Connect database to backend: 
                Now, make sure the database is connected before performing any of the actions through the backend. The connection code looks similar to the one provided below.
                                             
         

3. Configure Schema: 
         Firstly, configure the Schemas for MongoDB database, to store the data in such pattern. Use the data from the ER diagrams to create the schemas.
The schemas are looks like for the Application. 
                    

#### Tasks
- [x] **Database Schema Design** (done) — high priority
- [x] **Data Access Layer Implementation** (done) — high priority

### Milestone 4: Frontend Development
- **Status:** done
- **Priority:** medium
- **Due:** N/A

1. Setup React Application: 
• Create React application. 
• Configure Routing. 
• Install required libraries. 

2. Design UI components: 
• Create Components. 
• Implement layout and styling. 
• Add navigation. 


3. Implement frontend logic: 
• Integration with API endpoints. 
• Implement data binding. 


#### Tasks
- [x] **UI/UX Design & Prototyping** (done) — medium priority
- [x] **Client-Side Feature Development** (done) — high priority
- [x] **API Integration** (done) — high priority

### Milestone 5: Project Implementation
- **Status:** done
- **Priority:** medium
- **Due:** N/A

Finally, after finishing coding the projects we run the whole project to test it’s working process and look for bugs. Now, let’s have a final look at the working of our  Darshan Ease.


#### Tasks
- [x] **System Testing & QA** (done) — high priority
- [x] **Deployment** (done) — high priority
- [x] **Final Project Documentation** (done) — medium priority

