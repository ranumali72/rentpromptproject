"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs?: FAQItem[];
}

const defaultFAQs: FAQItem[] = [
  {
    question: "How do I use this product?",
    answer: "After purchase, you'll receive instant access to all features. Follow the included instructions and documentation to get started immediately."
  },
  {
    question: "What's included in this purchase?",
    answer: "You get full access to all features mentioned in the description, lifetime updates, and 24/7 support. No hidden fees or additional costs."
  },
  {
    // Must match /refundpolicy: no unconditional refund promise.
    question: "What if there's a problem with my purchase?",
    answer: "Contact RentPrompts support and we'll help put it right. Refunds are handled under the RentPrompts Refund Policy — where a purchase is eligible, support will arrange it."
  },
  {
    question: "How can I get help or support?",
    answer: "Our support team is available 24/7. You can reach us through the contact form, email, or live chat. We typically respond within a few hours."
  },
  {
    question: "Will I receive updates?",
    answer: "Absolutely! All updates and new features are included at no extra cost. You'll be notified when new versions are available."
  },
  {
    question: "Can I use this on multiple devices?",
    answer: "Yes, you can use this product on multiple devices with your account. There are no device limitations."
  }
];

const FAQSection = ({ faqs = defaultFAQs }: FAQSectionProps) => {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(item => item !== index)
        : [...prev, index]
    );
  };

  return (
    // shadow + text-left mirror ProductCommentsSection right above it: without a
    // visible boundary this card's true (already full) width reads as narrower, and without
    // text-left it inherits the ebook PDP's text-center, pushing the answer copy off the start.
    <div className="bg-card rounded-lg py-6 shadow-lg hover:shadow-xl transition-shadow text-left">
      <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Frequently Asked Questions</h2>
      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => toggleItem(index)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-accent transition-colors"
            >
              <span className="font-medium text-foreground">{faq.question}</span>
              {openItems.includes(index) ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
            {openItems.includes(index) && (
              <div className="px-4 pt-3 pb-4 border-t border-border">
                <p className="text-foreground/80 leading-relaxed">{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQSection;
