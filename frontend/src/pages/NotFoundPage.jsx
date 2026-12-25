import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <main className="flex min-h-screen items-center justify-center bg-background p-4">
    <section className="w-full max-w-md rounded-xl bg-surface border border-border p-8 text-center shadow-xl">
      <h1 className="text-2xl font-bold text-content">Page not found</h1>
      <p className="mt-4 text-content-muted">This link does not lead to a page in TaskForge.</p>
      <Link to="/" className="btn-primary mt-5 inline-block">Go to TaskForge</Link>
    </section>
  </main>
);

export default NotFoundPage;
