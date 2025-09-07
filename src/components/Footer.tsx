export default function Footer() {
  return (
    <footer className="text-center py-8 mt-12">
      <p className="text-gray-600">
        Made by{' '}
        <a
          href="https://www.misbahan.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-800 font-medium hover:text-cyan-600 transition-colors cursor-pointer underline decoration-transparent hover:decoration-cyan-600 underline-offset-2"
        >
          Misbah
        </a>
      </p>
    </footer>
  );
}