export default function Footer() {
  return (
    <footer className="text-center py-12 mt-16">
      <p className="text-sand-600">
        Made by{' '}
        <a
          href="https://www.misbahan.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sand-800 font-medium hover:text-sky-600 transition-colors cursor-pointer underline decoration-transparent hover:decoration-sky-600 underline-offset-2 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 rounded"
        >
          Misbah
        </a>
      </p>
    </footer>
  );
}