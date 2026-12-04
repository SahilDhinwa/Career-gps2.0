// Questions 21-40 (Sharir & Indriya Sthana)
const CHARAKA_QUESTIONS_2 = [
  { questionText: "'षड्धातुज पुरुष' में पञ्चमहाभूतों के अतिरिक्त छठा भाव क्या है?", options: ["मन", "अहङ्कार", "चेतना", "बुद्धि"], correctAnswerIndex: 2 },
  { questionText: "'शुक्रशोणितजीवसंयोगे तु खलु......।' (रिक्त स्थान भरें)", options: ["गर्भाशयगते गर्भसंज्ञा भवति", "कुक्षिगते गर्भसंज्ञा भवति", "योनौ गर्भसंज्ञा भवति", "नाभिगते गर्भसंज्ञा भवति"], correctAnswerIndex: 1 },
  { questionText: "गर्भ में 'त्वक्, रक्त, मांस, मेद, नाभि, हृदय' किस भाव से उत्पन्न होते हैं?", options: ["मातृज", "पितृज", "रसज", "सात्म्यज"], correctAnswerIndex: 0 },
  { questionText: "चरक शारीर स्थान के अनुसार शरीर में कुल अस्थियों की संख्या कितनी है?", options: ["300", "306", "360", "206"], correctAnswerIndex: 2 },
  { questionText: "पर ओज (हृदयस्थ ओज) का प्रमाण कितना होता है?", options: ["अष्ट बिन्दु", "अर्ध अञ्जलि", "एक अञ्जलि", "दो बिन्दु"], correctAnswerIndex: 0 },
  { questionText: "चरक के अनुसार 'मन' के कितने गुण माने गए हैं?", options: ["1", "2 (अणुत्व और एकत्व)", "3 (सत्त्व, रज, तम)", "5"], correctAnswerIndex: 1 },
  { questionText: "'चतुर्विंशति पुरुष' (24 तत्त्व) में क्या सम्मिलित है?", options: ["अष्ट प्रकृति + षोडश विकार", "एकादश इन्द्रिय + पञ्चमहाभूत", "पञ्चतन्मात्रा + मन", "इनमें से कोई नहीं"], correctAnswerIndex: 0 },
  { questionText: "शारीर स्थान के अनुसार पञ्चमहाभूतों में 'आकाश' का विशिष्ट गुण क्या है?", options: ["स्पर्श", "रूप", "रस", "शब्द"], correctAnswerIndex: 3 },
  { questionText: "चरक के अनुसार सत्त्व (मन) के मुख्य कितने भेद (महाभेद) हैं?", options: ["2", "3 (सात्त्विक, राजसिक, तामसिक)", "7", "16"], correctAnswerIndex: 1 },
  { questionText: "चरक संहिता के अनुसार शरीर में कुल कितनी त्वचाएँ (Skin layers) बताई गई हैं?", options: ["5", "6", "7", "8"], correctAnswerIndex: 1 },
  { questionText: "चरक संहिता में 'इन्द्रिय स्थान' का मुख्य प्रतिपाद्य विषय क्या है?", options: ["इन्द्रिय रचना", "अरिष्ट (मृत्युसूचक) लक्षण", "इन्द्रिय रोग", "शरीर प्रमाण"], correctAnswerIndex: 1 },
  { questionText: "'पुष्पितक' (पुष्पितक इन्द्रिय) का वर्णन चरक के किस स्थान में है?", options: ["विमान स्थान", "निदान स्थान", "इन्द्रिय स्थान", "शारीर स्थान"], correctAnswerIndex: 2 },
  { questionText: "इन्द्रिय स्थान के अनुसार 'छाया' कितने प्रकार की होती है?", options: ["4", "5", "6", "7"], correctAnswerIndex: 1 },
  { questionText: "चरक के अनुसार 'प्रभा' कितने प्रकार की होती है?", options: ["5", "6", "7", "8"], correctAnswerIndex: 2 },
  { questionText: "'गोमयचूर्णवर्णाभं...' (गाय के सूखे गोबर के चूर्ण जैसा) किस व्याधि का अरिष्ट शकृत् लक्षण है?", options: ["राजयक्ष्मा", "प्रमेह", "गुल्म", "उदर रोग"], correctAnswerIndex: 0 },
  { questionText: "'क्षीरघृतभ्यासो ...............।' (अग्र्यसंग्रह पूर्ण करें)", options: ["जीवनीयानाम्", "बृंहणानाम्", "रसायनानाम्", "वृष्याणाम्"], correctAnswerIndex: 2 },
  { questionText: "संतर्पणोत्थ व्याधियों की श्रेष्ठ चिकित्सा क्या मानी गई है?", options: ["अपतर्पण (रूक्षण)", "संतर्पण (बृंहण)", "स्नेहन", "रक्तमोक्षण"], correctAnswerIndex: 0 },
  { questionText: "विधीशोणितीय अध्याय के अनुसार शुद्ध रक्त का वर्ण कैसा होता है?", options: ["गुञ्जाफल सवर्ण", "पद्मालक्तक सन्ननिभ", "इन्द्रगोपक सङ्काश", "उपर्युक्त सभी"], correctAnswerIndex: 3 },
  { questionText: "चरक के अनुसार 'त्रिमर्म' (Three vital organs) में कौन सम्मिलित नहीं है?", options: ["हृदय", "बस्ति", "शिर", "नाभि"], correctAnswerIndex: 3 },
  { questionText: "अष्टौ निन्दित पुरुष में सर्वाधिक निन्दित (Most condemned) किसे माना गया है?", options: ["अतिदीर्घ", "अतिह्रस्व", "अतिस्थूल", "अतिकृश"], correctAnswerIndex: 2 }
];

import QuizPlayer from "@/components/quiz/QuizPlayer";

export default function QuizPage() {
  return <QuizPlayer id="charaka-test-2" title="Test 2" questions={CHARAKA_QUESTIONS_2} />;
}
