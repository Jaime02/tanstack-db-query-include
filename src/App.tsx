import {
  createCollection,
  useLiveQuery,
  type Collection,
} from '@tanstack/react-db';
import { QueryClient } from '@tanstack/react-query';
import { queryCollectionOptions } from '@tanstack/query-db-collection';

type Schema = {
  id: string;
};
const store: Record<string, Schema> = {
  abc: { id: 'abc' },
  def: { id: 'def' },
  ghi: { id: 'ghi' },
};

const thingsCollection = createCollection(
  queryCollectionOptions({
    queryClient: new QueryClient(),
    queryKey: ['things'],
    queryFn: async () => Object.values(store),
    getKey: (thing) => thing.id,
  })
);

function Things({ thingsCollection }: { thingsCollection: Collection<Schema> }) {
  const { data, isLoading } = useLiveQuery((q) => q.from(({thingsCollection}));
  console.log("Data:", JSON.stringify(data))
  return (
    <div>
      <p>
        Loading: {isLoading.toString()}
      </p>
      <p className="font-mono">{JSON.stringify(data)}</p>
    </div>
  );
}

function App() {
  return (
    <div>
      <h1 className="font-bold">Without sleep</h1>
      <Things thingsCollection={thingsCollection} />
    </div>
  );
}

export default App;
