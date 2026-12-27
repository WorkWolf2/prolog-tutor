import React from 'react';
import type { TheoryBlock } from '../types';

export const TheoryBlockView: React.FC<{ block: TheoryBlock }> = ({ block }) => {
  switch (block.type) {
    case 'paragraph':
      return <p className="theory-p">{block.text}</p>;
    case 'list':
      return (
        <ul className="theory-list">
          {block.items?.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <pre className="theory-code">
          <code>{block.code}</code>
        </pre>
      );
    case 'table':
      return (
        <div className="theory-table-wrap">
          <table className="theory-table">
            <thead>
              <tr>
                {block.headers?.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows?.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout':
      return (
        <div className={`callout callout--${block.variant || 'info'}`}>
          {block.title && <div className="callout__title">{block.title}</div>}
          <div className="callout__text">{block.text}</div>
        </div>
      );
    default:
      return null;
  }
};
