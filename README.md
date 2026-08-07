# 📝 Todo App - Learning Project

> A practice project built to learn JavaScript fundamentals, DOM manipulation, and localStorage API.

![Project Status](https://img.shields.io/badge/status-learning%20project-yellow)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?logo=javascript)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

---

## 🎯 Purpose

This is a **learning project** I built to practice frontend development skills. It's **not production-ready** and was created purely for educational purposes.

---

## 🧠 What I Learned

Through building this project, I practiced:

- ✅ **JavaScript ES6+** - Modern syntax and features
- ✅ **DOM Manipulation** - Dynamic content rendering
- ✅ **LocalStorage API** - Persistent data without backend
- ✅ **Event Delegation** - Efficient event handling
- ✅ **Drag & Drop API** - Interactive UI elements
- ✅ **Chart.js Integration** - Data visualization
- ✅ **CSS Custom Properties** - Maintainable styling
- ✅ **Responsive Design** - Mobile-first approach

---

## 🚀 Features

- ➕ Add new tasks
- ✔️ Mark tasks as complete
- 🗑️ Delete tasks
- 🔄 Drag and drop reordering
- 💾 Persistent storage (localStorage)
- 📊 Task statistics visualization
- 🎨 Clean, modern UI

---

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Custom properties, Flexbox, Grid
- **Vanilla JavaScript** - No frameworks
- **Chart.js** - Statistics visualization
- **LocalStorage** - Data persistence

---

## 🌐 Demo Preview
🔗 *Live Demo:* (https://mehdi-dev-sudo.github.io/todo-app-Learning/)

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/Mehdi-dev-sudo/todo-app-learning.git

# Navigate to project directory
cd todo-app-learning

# Open in browser
# Just open index.html in your browser - no build step needed!
```

---

## 🎓 Learning Journey

This project was built as part of my frontend development learning path. I initially struggled with JavaScript logic and got help from Claude AI to understand concepts like:

- Object-oriented patterns in vanilla JS
- Event delegation vs direct event binding
- Efficient DOM updates
- Managing application state

After getting help, I **spent 2 days** going through every line of code:

- Explaining it to myself
- Rewriting it from scratch
- Understanding why each part works

---

## 🔍 Project Structure

```bash
todo-app-learning/
├── index.html
├── manifest.json
├── assets/
│   └── icon.svg
├── css/
│   ├── styles.css
│   └── animations.css
├── js/
│   ├── storage.js
│   ├── notify.js
│   ├── modal.js
│   ├── chart.js
│   ├── dragdrop.js
│   └── app.js
└── README.md
```

---

## 🎯 Key Code Concepts

### LocalStorage Manager

```javascript
// Learned how to abstract storage operations
const StorageManager = {
  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  load(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
  },
};
```

### Event Delegation Pattern

```javascript
// Instead of adding listener to each button:
tasksList.addEventListener('click', e => {
  if (e.target.classList.contains('delete-btn')) {
    this.deleteTask(taskId);
  }
});
```

---

## ⚠️ Limitations

Since this is a learning project:

- ❌ No backend/database
- ❌ No user authentication
- ❌ No unit tests
- ❌ Not optimized for production
- ❌ Limited error handling
- ❌ No accessibility audit

---

## 🚧 Future Improvements (If I Revisit)

- [ ] Add task categories/tags
- [ ] Add due dates and reminders
- [ ] Export/import task data
- [ ] Write unit tests

---

## 📚 Resources That Helped Me

- [MDN - LocalStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [JavaScript.info - Event Delegation](https://javascript.info/event-delegation)
- [MDN - Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)

---

## 👨‍💻 About Me

I'm Mehdi, a **Junior Frontend Developer** from Iran 🇮🇷, learning web development and building my skills step by step.

- 🌱 Currently learning: TypeScript & React
- 🎯 Goal: Full-Stack Development + Cybersecurity
- ☕ Coding with: Coffee, Lofi Music & Night Coding sessions

---

## 📬 Connect

- GitHub: [@Mehdi-dev-sudo](https://github.com/Mehdi-dev-sudo)
- Email: mehdi.khorshidi9339@gmail.com
- Telegram: [@Mehdi_ds_KH](https://t.me/Mehdi_ds_KH)

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- Thanks to Claude AI for helping me understand complex JavaScript concepts
- Inspired by various Todo app tutorials and best practices
- Built as part of my self-taught developer journey

---

<div align="center">

**⭐ If you're also learning, feel free to fork and experiment!**

Made with ☕ and 🎵 by [Mehdi Khorshidi](https://github.com/Mehdi-dev-sudo)

</div>
