let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let events = JSON.parse(localStorage.getItem('events')) || [];

    function renderTasks() {
      const list = document.getElementById('taskList');
      list.innerHTML = '';
      tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = task.completed ? 'completed' : '';
        const span = document.createElement('span');
        span.textContent = task.text;
        span.onclick = () => toggleTask(index);
        const delBtn = document.createElement('button');
        delBtn.textContent = '✖';
        delBtn.onclick = () => deleteTask(index);
        li.appendChild(span);
        li.appendChild(delBtn);
        list.appendChild(li);
      });
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function renderEvents() {
      const list = document.getElementById('eventList');
      list.innerHTML = '';
      events.forEach((event, index) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = `${event.text} - ${new Date(event.datetime).toLocaleString()}`;
        const delBtn = document.createElement('button');
        delBtn.textContent = '✖';
        delBtn.onclick = () => deleteEvent(index);
        li.appendChild(span);
        li.appendChild(delBtn);
        list.appendChild(li);
      });
      localStorage.setItem('events', JSON.stringify(events));
    }

    function addTask() {
      const input = document.getElementById('taskInput');
      if (input.value.trim() === '') return;
      tasks.push({ text: input.value.trim(), completed: false });
      input.value = '';
      renderTasks();
    }

    function addEvent() {
      const eventInput = document.getElementById('eventInput');
      const eventDate = document.getElementById('eventDate');
      if (eventInput.value.trim() === '' || eventDate.value === '') return;
      events.push({ text: eventInput.value.trim(), datetime: eventDate.value });
      eventInput.value = '';
      eventDate.value = '';
      renderEvents();
    }

    function toggleTask(index) {
      tasks[index].completed = !tasks[index].completed;
      renderTasks();
    }

    function deleteTask(index) {
      tasks.splice(index, 1);
      renderTasks();
    }

    function deleteEvent(index) {
      events.splice(index, 1);
      renderEvents();
    }

    async function getAISuggestions() {
      const aiDiv = document.getElementById('aiSuggestions');
      aiDiv.textContent = 'Thinking...';
      const prompt = `Here are my tasks: ${tasks.map(t => t.text).join(', ')} and my events: ${events.map(e => e.text + ' at ' + e.datetime).join(', ')}. Please suggest how to organize or improve them.`;

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': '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'
          },
          body: JSON.stringify({
          model: 'gpt-4',
          messages: [{ role: 'user', content: prompt }],thoro
          max_tokens: 150
          })
        });
        const data = await response.json();
        aiDiv.textContent = data.choices[0].message.content.trim();
      } catch (error) {
        console.error('Error fetching AI suggestions:', error);
        aiDiv.textContent = 'Error fetching AI suggestions.';
      }
    }

    async function processNaturalLanguage() {
      const nlInput = document.getElementById('nlInput');
      if (nlInput.value.trim() === '') return;
      const userText = nlInput.value.trim();
      nlInput.value = '';

      const prompt = `Analyze this input: "${userText}". Determine if it's a TASK or an EVENT. If EVENT, extract a datetime in ISO format. Respond in JSON with keys: type (task/event), text, datetime (if event).`;

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': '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'
          },
          body: JSON.stringify({
          model: 'gpt-4',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 100
          })
        });
        const data = await response.json();
        const parsed = JSON.parse(data.choices[0].message.content.trim());

        if (parsed.type.toLowerCase() === 'task') {
          tasks.push({ text: parsed.text, completed: false });
          renderTasks();
        } else if (parsed.type.toLowerCase() === 'event' && parsed.datetime) {
          events.push({ text: parsed.text, datetime: parsed.datetime });
          renderEvents();
        } else {
          alert('Could not understand the input.');
        }
      } catch (error) {
        console.error('Error processing natural language input:', error);
        alert('Error processing natural language input.');
      }
    }

    renderTasks();
    renderEvents();
  
