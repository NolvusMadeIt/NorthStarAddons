import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export default function Md({ children, className = '' }) {
  return <div className={`prose ${className}`}><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children }) => <a href={href} {...(/^https?:/.test(href || '') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>, img: ({ src, alt }) => <img src={src} alt={alt || ''} loading="lazy" /> }}>{children || ''}</ReactMarkdown></div>;
}
