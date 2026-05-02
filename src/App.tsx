import {
  createCollection,
  useLiveQuery,
  toArray,
  eq,
} from '@tanstack/react-db';
import { QueryClient } from '@tanstack/react-query';
import { queryCollectionOptions } from '@tanstack/query-db-collection';
import { useState } from 'react';

type Thing = {
  id: number;
  description: string;
  linkedThingId: number | null;
};

type LinkedThing = {
  id: number;
  name: string;
};

const thingStore: Record<string, Thing> = {
  first: { id: 1, description: 'First thing: Linked to Apple', linkedThingId: 1 },
  second: { id: 2, description: 'Second thing: Linked to Banana', linkedThingId: 2 },
  third: { id: 3, description: 'Third thing: Not linked', linkedThingId: null },
};

const linkedThingStore: Record<string, LinkedThing> = {
  first: { id: 1, name: 'Linked Thing 1: Apple' },
  second: { id: 2, name: 'Linked Thing 2: Banana' },
};

const queryClient = new QueryClient();
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const thingCollection = createCollection(
  queryCollectionOptions({
    queryClient,
    queryKey: ['things'],
    queryFn: async () => { await sleep(1000); return Object.values(thingStore); },
    getKey: (thing) => thing.id,
  })
);

const linkedThingCollection = createCollection(
  queryCollectionOptions({
    queryClient,
    queryKey: ['linkedThings'],
    queryFn: async () => { await sleep(3000); return Object.values(linkedThingStore); },
    getKey: (linkedThing) => linkedThing.id,
  })
);

function Things({ thingId }: { thingId: number }) {
  const { data: thing, isLoading } = useLiveQuery((q) =>
    q
      .from({ thing: thingCollection })
      .where(({ thing }) => eq(thing.id, thingId))
      .select(({ thing }) => ({
        ...thing,
        linkedThing: toArray(
          q
            .from({ linkedThing: linkedThingCollection })
            .where(({ linkedThing }) => eq(linkedThing.id, thing.linkedThingId))
        ),
      })).findOne(), [thingId]
  );

  console.log('thing:', thing);
  console.log("thing?.linkedThing:", JSON.stringify(thing?.linkedThing));

  return (
    <div className="flex flex-col gap-6 m-6">
      <p>Thing ID={thingId}. Loading: {isLoading.toString()}</p>
      <p>Description: {thing?.description}</p>
      {/* there should be a type error here because thing.linkedThing may not be defined while the query is loading*/}
      <p>Linked Thing: {thing?.linkedThing.at(0)?.name}</p>
    </div>
  );
}

function App() {
  const [thingId, setThingId] = useState(1);
  const goToNextThing = () => {
    setThingId((prev) => (prev === Object.keys(thingStore).length ? 1 : prev + 1));
  }

  return <div className="p-6">
    <button onClick={goToNextThing} className="px-4 py-2 bg-blue-500 text-white rounded">
      Next Thing
    </button>
    <Things thingId={thingId} />
  </div>;
}

export default App;

