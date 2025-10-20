# Transcendence

**Notion Page:**
[https://www.notion.so/Transcendence-2329b0dad98480ada27dc8d534e1c75a?source=copy_link](https://www.notion.so/Transcendence-2329b0dad98480ada27dc8d534e1c75a?source=copy_link)

---

## 🐋 Running the Docker

1. Copy the `.env.schema` file and rename it to `.env`.
   Add any required sensitive information.
   ⚠️ **Note:** This file must **never** be committed to Git.

2. Build and run the project containers:

   ```bash
   make
   ```

3. Verify containers are running:

   ```bash
   docker ps
   ```

---

## 📦 Installing New Packages or Libraries

If you need to install new npm packages (for example, `better-sqlite3` or `fastify`):

1. **Enter the backend container shell:**

   ```bash
   docker exec -it <container-name> sh
   ```

   for example:
   ```bash
   docker exec -it backend sh
   ```

2. **Install the desired package inside the container:**

   ```bash
   npm install <package-name>
   ```

3. This will automatically update the `package.json` and `package-lock.json` files inside the container.

4. **Exit the container** and confirm the updated dependencies:

   ```bash
   exit
   ```

5. Next time you rebuild the container (via `make` or Dockerfile build),
   `npm install` will automatically install all packages listed in `package.json`,
   including the newly added ones.

---
