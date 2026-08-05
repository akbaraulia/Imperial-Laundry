# Troubleshooting Guide — LaundryFlow

Solutions to common installation and operational issues.

---

## 1. Database & Migration Issues

### Issue: `SQLite database file is locked`
- **Cause:** Another process (Prisma Studio or running server) is accessing `dev.db`.
- **Solution:** Stop all running node processes or restart the development server.

### Issue: `Prisma Client not generated`
- **Solution:** Run `npx prisma generate` to rebuild client types.

---

## 2. File Upload & Permission Issues

### Issue: `Upload failed or permission denied`
- **Solution:** Ensure the `public/uploads` directory exists and the Node process has read/write permissions.

---

## 3. Build & Type Checking

### Issue: `TypeScript compilation errors after updating .env`
- **Solution:** Delete the `.next` directory and re-run `npm run build`.
