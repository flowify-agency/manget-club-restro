import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const faqs = [
  {
    question: "What is the best restaurant in Patna for families?",
    answer: "Magnet Club & Restro is the best family restaurant in Patna, offering a dedicated elegant dining zone, a diverse multi-cuisine menu, and a premium atmosphere on Boring Road."
  },
  {
    question: "Which cafe is open late night in Patna?",
    answer: "Magnet Club & Restro is a premier late-night destination in Patna. We serve premium coffee, mocktails, and delicious food late into the evening."
  },
  {
    question: "Are there any good clubs in Patna?",
    answer: "Yes, Magnet Club is Patna's top nightlife destination. We feature an exclusive VIP lounge, a premium bar, and high-energy weekend DJ nights."
  },
  {
    question: "Is Magnet Club good for couples?",
    answer: "Magnet Club & Restro provides the perfect romantic setting for couples in Patna, featuring cozy seating, ambient lighting, and a beautiful rooftop dining experience."
  },
  {
    question: "Does Magnet Club & Restro take reservations?",
    answer: "Yes, you can instantly book a table or private event space at our Patna location directly through our website or via WhatsApp."
  },
  {
    question: "What time does Magnet Club close?",
    answer: "Our Patna venue is open daily from 11:00 AM to 10:00 PM, with extended hours for special VIP club nights and private events."
  },
  {
    question: "What cuisine does Magnet Restro serve?",
    answer: "We serve a premium mix of North Indian, Continental, and Pan-Asian dishes, expertly crafted by our top chefs in Patna."
  },
  {
    question: "Where is Magnet Club located in Patna?",
    answer: "We are centrally located on the Ground Floor of G V Mall, on Boring Road, Patna, making it easily accessible from all major neighborhoods."
  },
  {
    question: "How much does it cost to dine at Magnet Club?",
    answer: "The average cost for two people is approximately ₹1,200 to ₹2,000, offering affordable luxury dining right in the heart of Patna."
  },
  {
    question: "Do you host birthday parties in Patna?",
    answer: "Absolutely. Magnet Club is a top birthday venue in Patna, offering customizable food packages, private space reservations, and custom decor setups."
  },
  { question: "Is parking available at Magnet Club & Restro?", answer: "Yes, secure parking is available at G V Mall on Boring Road for all our restaurant and club guests." },
  { question: "Do you serve vegetarian food?", answer: "Yes, we have an extensive vegetarian menu featuring delicious North Indian, Continental, and Pan-Asian pure veg options." },
  { question: "Is there a dress code for the nightclub?", answer: "We encourage smart casual or party wear. Flip-flops and athletic wear are generally not permitted during weekend DJ nights." },
  { question: "Can I book the rooftop for a private event?", answer: "Yes, our beautiful rooftop area in Patna can be booked for private parties, anniversaries, and corporate events." },
  { question: "Do you offer Jain food options?", answer: "Yes, our chefs can prepare customized Jain food without onion and garlic upon prior request." },
  { question: "Is Magnet Club wheelchair accessible?", answer: "Yes, being located in G V Mall, our venue offers elevator access and is fully wheelchair accessible." },
  { question: "What payment methods do you accept?", answer: "We accept all major credit/debit cards, UPI, Google Pay, PhonePe, Paytm, and cash." },
  { question: "Do you have live music or a DJ?", answer: "Yes! We feature live music on select weekdays and host top DJs for electrifying club nights on weekends." },
  { question: "Can I bring my own cake for a birthday celebration?", answer: "You are welcome to bring your own cake. Alternatively, we can arrange a premium custom cake for you with advance notice." },
  { question: "Are kids allowed in the restaurant?", answer: "Yes, families with children are warmly welcomed in our dedicated family dining zone during restaurant hours." },
  { question: "Is smoking allowed inside?", answer: "We have a designated outdoor smoking area to ensure a comfortable environment for all guests." },
  { question: "Do you serve alcohol?", answer: "We serve an exceptional range of premium mocktails, artisan coffees, and non-alcoholic beverages." },
  { question: "How far in advance should I book a table for weekends?", answer: "We recommend booking at least 24 to 48 hours in advance for Friday and Saturday nights due to high demand in Patna." },
  { question: "Can I host a corporate meeting or lunch?", answer: "Certainly. We offer corporate lunch packages and can provide a quiet, sophisticated environment for business meetings." },
  { question: "Do you have free Wi-Fi for guests?", answer: "Yes, complimentary high-speed Wi-Fi is available for all our dining and club guests." },
  { question: "Are pets allowed?", answer: "Currently, pets are not permitted inside the restaurant and club premises." },
  { question: "What is your cancellation policy for table reservations?", answer: "Please let us know at least 2 hours in advance if you need to cancel or modify your standard table reservation." },
  { question: "Do you have a cover charge for the club?", answer: "Cover charges may apply on specific special event nights, weekend DJ events, or for stag entry." },
  { question: "Can we customize the food menu for a private party?", answer: "Yes, our culinary team will work with you to create a fully customized buffet or set menu for your private event." },
  { question: "What is the best dish to try at Magnet?", answer: "Our signature North Indian curries, wood-fired style pizzas, and exotic Pan-Asian dim sums are highly recommended by guests." },
  { question: "Do you offer food delivery in Patna?", answer: "Yes, you can order online directly through our website, or find us on Zomato and Swiggy for quick delivery." },
  { question: "Is photography allowed inside?", answer: "Yes, feel free to take photos! Our neon signs and rooftop make for the perfect Instagram spots in Patna." },
  { question: "Do you have a couples-only section?", answer: "While we don't have a strictly couples-only section, our rooftop and cozy indoor corners offer excellent privacy for romantic dates." },
  { question: "What is the nearest landmark to Magnet Club?", answer: "We are located inside G V Mall on Boring Road, a major and easily recognizable landmark in central Patna." },
  { question: "Are there any student discounts?", answer: "We occasionally run promotional offers. Follow our Instagram page for the latest updates on discounts and happy hours." },
  { question: "Can we rent out the entire venue?", answer: "Yes, the entire venue can be exclusively booked for large-scale events, weddings receptions, or major corporate parties." },
  { question: "Do you offer catering services outside the restaurant?", answer: "Currently, we focus on providing the best in-house dining and event experience within our venue." },
  { question: "Are stag entries allowed in the club?", answer: "Stag entry is subject to our profiling policy and may be restricted on busy weekend nights to maintain a balanced crowd." },
  { question: "What time is the best to visit for a quiet family dinner?", answer: "For a quieter family dining experience, we recommend visiting between 12:00 PM and 7:00 PM." },
  { question: "Is there a VIP section?", answer: "Yes, our VIP lounge offers premium seating, dedicated service, and the best view of the DJ console." },
  { question: "How do I book the VIP lounge?", answer: "You can request the VIP lounge through our online reservation form under the 'Private Space' booking option." },
  { question: "Does Magnet Club have security?", answer: "Yes, we employ professional security staff to ensure a safe, secure, and premium environment for all our guests." },
  { question: "Are mocktails available?", answer: "We pride ourselves on a massive menu of artisan mocktails, shakes, and signature virgin mojitos." },
  { question: "Do you have high chairs for babies?", answer: "Yes, high chairs are available upon request for our family dining guests." },
  { question: "Is the venue air-conditioned?", answer: "Our indoor dining room and nightclub are fully centrally air-conditioned for your comfort." },
  { question: "What happens if I arrive late for my reservation?", answer: "We hold reserved tables for up to 15 minutes past the booking time before releasing them." },
  { question: "Can I walk in without a reservation?", answer: "Walk-ins are always welcome, though reservations are highly recommended during weekends and holidays." },
  { question: "Do you play Bollywood music?", answer: "Yes, our club nights feature a high-energy mix of Bollywood, Punjabi, EDM, and commercial chartbusters." },
  { question: "Are there any hidden service charges?", answer: "We maintain complete transparency in billing. Any applicable taxes and optional service charges are clearly mentioned on the menu." },
  { question: "How can I apply for a job at Magnet?", answer: "You can drop your resume at our front desk or contact us via email for current openings in hospitality and management." },
  { question: "Do you host kitty parties?", answer: "Yes, Magnet Club is a very popular venue in Patna for daytime kitty parties with special food and beverage packages." },
  { question: "Can I organize a surprise party here?", answer: "Absolutely! Our team is excellent at coordinating surprise birthday or anniversary parties." },
  { question: "Is the rooftop open during the rainy season?", answer: "Our rooftop has covered sections, but availability may depend on extreme weather conditions." },
  { question: "Do you serve vegan desserts?", answer: "We offer select dairy-free and vegan dessert options upon request." },
  { question: "How big is the dance floor?", answer: "Our nightclub features a spacious, state-of-the-art dance floor designed for the ultimate party experience in Patna." },
  { question: "Can you accommodate food allergies?", answer: "Yes, please inform your server about any food allergies, and our chefs will ensure your meal is prepared safely." },
  { question: "Do you have a dedicated dance night for couples?", answer: "We frequently host couple-special nights, especially around Valentine's Day and major holidays." },
  { question: "Is valet parking available?", answer: "Valet parking services are available during peak hours and special events for your convenience." },
  { question: "What makes Magnet different from other cafes in Patna?", answer: "Magnet offers a dual experience: a serene, luxurious fine-dining environment by day, and Patna's most electrifying nightclub by night." }
];

export const metadata = {
  title: 'Frequently Asked Questions | Magnet Club & Restro Patna',
  description: 'Find answers to common questions about Magnet Club & Restro in Patna. Information on reservations, menu, events, and nightlife.',
};

export default function FAQPage() {

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      <main className="min-h-screen bg-void text-text-primary pt-32 pb-24 px-6 md:px-16 lg:px-24 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[50vw] h-[50vh] bg-gold-muted blur-[150px] opacity-10 pointer-events-none rounded-full" />
        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vh] bg-void/50 blur-[150px] opacity-50 pointer-events-none rounded-full" />
        
        <Link href="/" className="inline-flex items-center gap-2 text-zinc-300 hover:text-white transition-colors mb-12 text-sm uppercase tracking-widest">
          <ArrowLeft size={16} /> Back Home
        </Link>

        <div className="max-w-3xl mx-auto relative z-10">
          <span className="inline-flex items-center gap-3 text-zinc-300 text-xs sm:text-sm tracking-[0.4em] uppercase font-heading mb-6">
            <span className="w-8 h-px bg-gold/40" />
            Learn More
            <span className="w-8 h-px bg-gold/40" />
          </span>
          <h1 className="text-4xl md:text-6xl font-heading text-gold-gradient mb-16 londrina-shadow-regular tracking-wide uppercase">
            Frequently Asked Questions
          </h1>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details 
                key={index} 
                className="group border border-white/5 bg-white/5 backdrop-blur-md rounded-2xl overflow-hidden transition-all duration-300 open:bg-white/10"
              >
                <summary className="w-full text-left px-6 py-5 flex justify-between items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="font-medium text-white/90 text-sm md:text-base pr-8">
                    {faq.question}
                  </span>
                  <span className="text-gold flex-shrink-0 transition-transform duration-300 group-open:rotate-180">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </span>
                </summary>
                <div className="px-6 pb-6 pt-2 text-sm md:text-base text-text-secondary leading-relaxed font-light border-t border-white/5">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
