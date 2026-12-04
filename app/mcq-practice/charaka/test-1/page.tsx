// The first 20 questions carefully extracted and formatted for the new engine!
const CHARAKA_QUESTIONS = [
  { questionText: "आयुर्वेद के 'त्रिसूत्र' (स्कन्धत्रय) में निम्नलिखित में से कौन सम्मिलित नहीं है?", options: ["हेतु", "लिङ्ग", "औषध", "सम्प्राप्ति"], correctAnswerIndex: 3 },
  { questionText: "चरक के अनुसार 'विपरीत गुणैर्देषमात्राकालोपपादितैः' यह किसका लक्षण है?", options: ["निदान", "पूर्वरूप", "उपशय", "सम्प्राप्ति"], correctAnswerIndex: 2 },
  { questionText: "'स्वेदोऽतिप्रवृत्तिरप्रवृत्तिर्वा, वैवर्ण्यं...' यह किस व्याधि का पूर्वरूप है?", options: ["प्रमेह", "कुष्ठ", "राजयक्ष्मा", "ज्वर"], correctAnswerIndex: 1 },
  { questionText: "'चिन्त्यं विचार्यमूह्यं च ध्येयं सङ्कल्पमेव च।' यह किसके विषय (कर्म) हैं?", options: ["बुद्धि", "आत्मा", "मन", "अहङ्कार"], correctAnswerIndex: 2 },
  { questionText: "'सर्वेषामेव रोगाणां निदानं कुपिता मलाः।' यह सिद्धान्त चरक के किस अध्याय में वर्णित है?", options: ["ज्वर निदान", "अपस्मार निदान", "गुल्म निदान", "प्रमेह निदान"], correctAnswerIndex: 1 },
  { questionText: "गुल्म के कुल कितने अधिष्ठान (स्थान) बताये गए हैं?", options: ["3", "4", "5", "7"], correctAnswerIndex: 2 },
  { questionText: "अपस्मार में 'फेनोद्वमी' (मुंह से झाग आना) लक्षण किस दोष की प्रधानता दर्शाता है?", options: ["वात", "पित्त", "कफ", "सन्निपात"], correctAnswerIndex: 0 },
  { questionText: "'गुरु चातर्पणं चेष्टं ............... कर्शनं प्रति।' (श्लोक पूर्ण करें)", options: ["कृशानां", "स्थूलानां", "प्रमेहिणां", "कुष्ठिनां"], correctAnswerIndex: 1 },
  { questionText: "प्रमेह व्याधि में मुख्य रूप से किस दोष की प्रधानता होती है?", options: ["वात", "पित्त", "कफ", "रक्त"], correctAnswerIndex: 2 },
  { questionText: "चरक सूत्रस्थान के अनुसार 'लङ्घन' के कुल कितने प्रकार हैं?", options: ["6", "8", "10", "12"], correctAnswerIndex: 2 },
  { questionText: "चरक विमान स्थान के अनुसार 'रस' कितने प्रकार के होते हैं?", options: ["4", "5", "6", "8"], correctAnswerIndex: 2 },
  { questionText: "अष्टौ आहार विधि विशेष आयतनों में 'प्रकृति' का क्या अर्थ है?", options: ["संयोग", "स्वभाव", "राशि", "उपयोग संस्था"], correctAnswerIndex: 1 },
  { questionText: "'त्रिविधं रोग विशेष विज्ञानम्' (रोग परीक्षा) में कौन सम्मिलित नहीं है?", options: ["प्रत्यक्ष", "अनुमान", "आप्तोपदेश", "युक्ति"], correctAnswerIndex: 3 },
  { questionText: "जनपदोध्वंस के मुख्य चार कारणों में कौन शामिल नहीं है?", options: ["वायु", "जल", "देश", "अग्नि"], correctAnswerIndex: 3 },
  { questionText: "दशविध परीक्ष्य भावों में 'करण' का तात्पर्य किससे है?", options: ["कर्ता", "कार्य", "भैषज्य", "देश"], correctAnswerIndex: 2 },
  { questionText: "चरक के अनुसार प्राणवह स्रोतस का मूल स्थान क्या है?", options: ["हृदय और महास्रोतस", "फुफ्फुस और श्वासनली", "यकृत और प्लीहा", "वृक्क और वपावहन"], correctAnswerIndex: 0 },
  { questionText: "चरक संहिता के अनुसार विमान स्थान में कृमि के कुल कितने भेद बताए गए हैं?", options: ["4", "5", "20", "24"], correctAnswerIndex: 2 },
  { questionText: "'परपक्षप्रतिषेधमात्रप्रयोजना.......।' यह वाद मार्ग के किस पद का लक्षण है?", options: ["वाद", "जल्प", "वितण्डा", "हेत्वाभास"], correctAnswerIndex: 2 },
  { questionText: "मनुष्यों में 'सार' कितने प्रकार के बताये गए हैं?", options: ["6", "7", "8", "9"], correctAnswerIndex: 2 },
  { questionText: "चरक के अनुसार 'सङ्ख्या प्राधान्य विधिविकल्प बलकाल' यह किसके भेद हैं?", options: ["हेतु", "सम्प्राप्ति", "पूर्वरूप", "उपशय"], correctAnswerIndex: 1 }
];

import QuizPlayer from "@/components/quiz/QuizPlayer";

export default function QuizPage() {
  return <QuizPlayer id="charaka-test-1" title="Test 1" questions={CHARAKA_QUESTIONS} />;
}
