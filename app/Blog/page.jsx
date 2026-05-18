import Link from 'next/link';

export const metadata = {
  title: 'Blog | Magnet Club & Restro - Best Restaurant in Patna',
  description: 'Read the latest updates, event news, and dining guides from Magnet Club & Restro in Patna.',
};

const blogPosts = [
  {
    title: 'Top 10 Restaurants in Patna for Family Dining (2026 Guide)',
    slug: 'top-10-restaurants-in-patna-for-family-dining',
    date: 'Oct 15, 2026',
    excerpt: 'Looking for the best family restaurant in Patna? Discover the top places where you can enjoy great ambiance, delicious multi-cuisine menus, and perfect service.',
    category: 'Dining'
  },
  {
    title: 'Best Cafes in Patna Open Late Night for Food & Vibes',
    slug: '#',
    date: 'Oct 10, 2026',
    excerpt: 'Craving late-night food in Patna? We explore the top late-night cafes and restaurants that offer the perfect vibe for night owls.',
    category: 'Nightlife'
  },
  {
    title: 'Nightlife in Patna: The Ultimate Clubs and Bars Guide',
    slug: '#',
    date: 'Oct 5, 2026',
    excerpt: 'Experience the electric nightlife of Patna. From VIP lounges to the best DJ setups, here is your guide to the city\'s top clubs.',
    category: 'Nightlife'
  },
  {
    title: 'Best Rooftop Restaurants in Patna for Starry Nights',
    slug: '#',
    date: 'Oct 1, 2026',
    excerpt: 'Discover the most scenic and romantic rooftop dining experiences in Patna, offering great food and incredible skyline views.',
    category: 'Dining'
  },
  {
    title: 'Boring Road Food Guide: Top Places to Eat',
    slug: '#',
    date: 'Sep 28, 2026',
    excerpt: 'Boring Road is the heart of Patna\'s culinary scene. Explore the best cafes, street food spots, and fine dining restaurants in the area.',
    category: 'Guides'
  },
  {
    title: 'Top Corporate Event Venues in Patna',
    slug: '#',
    date: 'Sep 20, 2026',
    excerpt: 'Planning a corporate lunch or an annual party? Check out the best venues in Patna that offer premium catering and private event spaces.',
    category: 'Events'
  },
  {
    title: 'Romantic Date Ideas in Patna: Fine Dining at Magnet',
    slug: '#',
    date: 'Sep 15, 2026',
    excerpt: 'Impress your partner with a perfect romantic evening. From candlelight dinners to rooftop mocktails, see why Magnet is Patna\'s top date spot.',
    category: 'Dining'
  },
  {
    title: 'What Makes a Great DJ Night? Inside Patna\'s Club Scene',
    slug: '#',
    date: 'Sep 10, 2026',
    excerpt: 'Ever wondered what goes into hosting the best weekend parties? Get an inside look at the sound, lights, and music that define Patna nightlife.',
    category: 'Nightlife'
  },
  {
    title: 'Guide to Authentic North Indian Cuisine in Patna',
    slug: '#',
    date: 'Sep 5, 2026',
    excerpt: 'Craving rich curries and tandoor specialties? Here is a guide to finding the most authentic North Indian flavors in the city.',
    category: 'Dining'
  },
  {
    title: 'Where to Host Your Next Birthday Party in Patna',
    slug: '#',
    date: 'Aug 28, 2026',
    excerpt: 'Celebrate in style! Discover the top birthday venues in Patna that offer customized decorations, private spaces, and amazing food packages.',
    category: 'Events'
  },
  {
    title: 'The Rise of Premium Cafe Culture in Patna',
    slug: '#',
    date: 'Aug 20, 2026',
    excerpt: 'From artisan coffee to aesthetic interiors, explore how the cafe culture in Patna has evolved to match metropolitan standards.',
    category: 'Culture'
  },
  {
    title: 'Best Mocktails to Try in Patna This Summer',
    slug: '#',
    date: 'Aug 15, 2026',
    excerpt: 'Beat the heat with the most refreshing and Instagram-worthy mocktails crafted by top mixologists in Patna.',
    category: 'Drinks'
  }
];

export default function BlogList() {
  return (
    <main className="min-h-screen bg-void text-text-primary pt-32 pb-24 px-6 md:px-16 lg:px-24 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-gold-muted blur-[150px] opacity-10 pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 w-[50vw] h-[50vh] bg-void/50 blur-[150px] opacity-50 pointer-events-none rounded-full" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <span className="inline-flex items-center gap-3 text-zinc-300 text-xs sm:text-sm tracking-[0.4em] uppercase font-heading mb-6">
          <span className="w-8 h-px bg-gold/40" />
          The Magnet Journal
          <span className="w-8 h-px bg-gold/40" />
        </span>
        <h1 className="text-4xl md:text-6xl font-heading text-gold-gradient mb-16 londrina-shadow-regular tracking-wide uppercase">
          Latest News & Guides
        </h1>

        <div className="grid gap-8">
          {blogPosts.map((post, index) => {
            const isComingSoon = post.slug === '#';
            const CardWrapper = isComingSoon ? 'div' : Link;
            
            return (
              <CardWrapper 
                href={!isComingSoon ? `/Blog/${post.slug}` : undefined} 
                key={index}
                className={`block border border-white/5 bg-white/5 backdrop-blur-md rounded-2xl p-6 md:p-8 transition-colors ${isComingSoon ? 'opacity-70 cursor-not-allowed' : 'hover:bg-white/10'}`}
              >
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <span className="text-xs uppercase tracking-widest text-gold bg-gold/10 px-3 py-1 rounded-full font-medium">
                    {post.category}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {post.date}
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-heading text-white mb-4">
                  {post.title}
                </h2>
                <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-light mb-6">
                  {post.excerpt}
                </p>
                <span className={`inline-flex items-center gap-2 text-gold text-sm tracking-widest uppercase font-medium ${!isComingSoon && 'hover:gap-3 transition-all'}`}>
                  {isComingSoon ? 'Coming Soon' : 'Read Article'} {!isComingSoon && <>&rarr;</>}
                </span>
              </CardWrapper>
            );
          })}
        </div>
      </div>
    </main>
  );
}
