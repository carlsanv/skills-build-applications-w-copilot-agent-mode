import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  endpoint: string;
  responseKey: keyof T;
  emptyText: string;
  renderItem: (item: T[keyof T] extends (infer U)[] ? U : never) => ReactNode;
};

export function CapabilityCard<T extends object>({
  title,
  description,
  endpoint,
  responseKey,
  emptyText,
  renderItem,
}: Props<T>) {
  const [items, setItems] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getJson<T>(endpoint)
      .then((response) => {
        if (!active) return;
        const value = response[responseKey];
        setItems(Array.isArray(value) ? value : []);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(requestError instanceof Error ? `Unable to load: ${requestError.message}` : 'Unable to load data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpoint, responseKey]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && error && <p role="alert">Unable to load data: {error}</p>}
        {!loading && !error && items.length === 0 && <p>{emptyText}</p>}
        {!loading && !error && items.length > 0 && (
          <ul className="list-group">
            {items.map((item, index) => (
              <li className="list-group-item" key={index}>
                {renderItem(item as T[keyof T] extends (infer U)[] ? U : never)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
