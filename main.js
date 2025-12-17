const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const app = express();
const port = 3000;
app.use(express.json());
const usersFilePath = path.resolve("./users.json")
app.post('/user', (req, res,next) => {
    const { name, age, email } = req.body;
    console.log(
        {name,age,email}
    );
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8')||`[]`);
    
    if (users.some((user) => user.email === email)) {
        res.status(400).json({ message: "Email already exists" });
    } else {
        users.push({ "id": randomUUID(), name, age, email });
        fs.writeFileSync(usersFilePath, JSON.stringify(users));
        res.json({ message: "User data received"});
    }
})

app.patch('/user/:id', (req, res, next) => {
    const { id } = req.params;
    const newUserData = req.body;
    console.log(newUserData);
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    const userIndex = users.findIndex((user) => user.id === id)
    if (userIndex === -1) {
        res.status(404).json({ message: "User not found" });
    } else if (newUserData.email && users.some((user) => user.email === newUserData.email && user.id !== id)) { 
        res.status(400).json({ message: "Email already exists" });
    } else {
        users[userIndex] = { ...users[userIndex], ...newUserData };
        fs.writeFileSync(usersFilePath, JSON.stringify(users));
        res.json({ message: "User data updated successfully" });
    }
})

app.delete('/user{/:id}', (req, res, next) => { 
    let { id } = req.params;
    if (!id) {
        id = req.body.id;
    }
    console.log(id);
    
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    const userIndex = users.findIndex((user) => user.id === id)
    if (userIndex === -1) {
        res.status(404).json({ message: "User not found" });
    } else {
        users.splice(userIndex, 1);
        fs.writeFileSync(usersFilePath, JSON.stringify(users));
        res.json({ message: "User deleted successfully" });
    }
});

app.get('/user/getByName', (req, res, next) => { 
    const { name } = req.query;
    console.log(name);
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    const filteredUsers = users.filter((user) => user.name === name);
    if (filteredUsers.length === 0) {
        res.status(404).json({ message: "No users found with the given name" });
    } else {
        res.json(filteredUsers);
    }
})

app.get('/user', (req, res, next) => {
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    res.json(users);
}
)
app.get('/user/filter', (req, res, next) => {
    const { age } = req.query;
    console.log(age);
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    const filteredUsers = users.filter((user) => user.age == age);
    if (filteredUsers.length === 0) {
        res.status(404).json({ message: "No users found with the given age" });
    } else {
        res.json(filteredUsers);
    }
}
)

app.get('/user/:id', (req, res, next) => { 
    const { id } = req.params;
    const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8') || `[]`);
    const user = users.find((user) => user.id === id);
    if (!user) {
        res.status(404).json({ message: "User not found" });
    } else {
        res.json(user);
    }
}
)

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
})