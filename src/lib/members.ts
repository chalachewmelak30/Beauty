export type Member = {
  id: string;
  name: string;
  age: number | null;
  city: string;
  occupation: string | null;
  intention: string;
  interests: string[];
  bio: string;
  image: string;
  imagePosition?: string;
  online?: boolean;
};

export const members: Member[] = [
  {
    id: "amelia",
    name: "Amelia",
    age: 29,
    city: "Brooklyn, NY",
    occupation: "Creative director",
    intention: "A serious relationship",
    interests: ["Art", "Travel", "Sunday cooking"],
    bio: "Collecting little moments, good books, and places that feel like home. Hoping to meet someone who means what they say.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 40%",
    online: true,
  },
  {
    id: "james",
    name: "James",
    age: 32,
    city: "Manhattan, NY",
    occupation: "Architect",
    intention: "A serious relationship",
    interests: ["Architecture", "Hiking", "Jazz"],
    bio: "Designing spaces by day, searching for the city's best little restaurant by night. Always up for a long walk.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 42%",
    online: true,
  },
  {
    id: "sophia",
    name: "Sophia",
    age: 27,
    city: "Queens, NY",
    occupation: "Pediatric nurse",
    intention: "Marriage-minded",
    interests: ["Parks", "Live music", "Family"],
    bio: "Big on kindness, little adventures, and making time for the people I love. Looking for my favorite teammate.",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 40%",
  },
  {
    id: "noah",
    name: "Noah",
    age: 30,
    city: "Jersey City, NJ",
    occupation: "Product designer",
    intention: "A serious relationship",
    interests: ["Coffee", "Cycling", "Design"],
    bio: "Curious by default. You'll find me on a bike trail, trying a new recipe, or asking for your book recommendations.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 35%",
  },
  {
    id: "olivia",
    name: "Olivia",
    age: 31,
    city: "Hoboken, NJ",
    occupation: "Small business owner",
    intention: "A serious relationship",
    interests: ["Weekend trips", "Plants", "Museums"],
    bio: "Building a life with intention, one plant and passport stamp at a time. Here for a warm heart and honest conversation.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 38%",
  },
  {
    id: "ethan",
    name: "Ethan",
    age: 34,
    city: "Brooklyn, NY",
    occupation: "Chef",
    intention: "Friendship leading to love",
    interests: ["Cooking", "Ocean swims", "Markets"],
    bio: "A home-cooked dinner is my love language. Looking for someone to laugh with, learn from, and make plans with.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85",
    imagePosition: "50% 42%",
  },
];

export function intentionLabel(value: string) {
  const labels: Record<string, string> = {
    SERIOUS_RELATIONSHIP: "A serious relationship",
    MARRIAGE: "Marriage-minded",
    FRIENDSHIP_LEADING_TO_RELATIONSHIP: "Friendship leading to love",
  };
  return labels[value] ?? value;
}

export const requests = [
  {
    id: "req-1",
    name: "Daniel, 33",
    city: "Brooklyn, NY",
    intention: "Looking for something real",
    text: "I would love to meet someone who values a calm Sunday as much as an impromptu weekend away. Good conversation, shared effort, and seeing where it goes.",
    image: members[1].image,
    time: "2 hours ago",
  },
  {
    id: "req-2",
    name: "Maya, 28",
    city: "Queens, NY",
    intention: "Ready for a meaningful connection",
    text: "Hoping to find a kind, emotionally available person to build a life full of laughter, little traditions, and new places together.",
    image: members[2].image,
    time: "5 hours ago",
  },
  {
    id: "req-3",
    name: "Oliver, 35",
    city: "Manhattan, NY",
    intention: "Open to friendship that grows",
    text: "Let's start with good coffee and a conversation that runs longer than expected. I appreciate curiosity, warmth, and a good sense of humor.",
    image: members[5].image,
    time: "Yesterday",
  },
];
