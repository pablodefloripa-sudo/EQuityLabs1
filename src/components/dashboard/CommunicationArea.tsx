import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Paperclip, Volume2, VolumeX, Loader2, Maximize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VoiceWaveform } from './VoiceWaveform';
import { useVoiceCommands } from '@/hooks/useVoiceCommands';
import { useAIChat } from '@/hooks/useAIChat';
import { useKokoroTTS } from '@/hooks/useKokoroTTS';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface CommunicationAreaProps {
  onEnterFocusMode: () => void;
}

export const CommunicationArea = ({ onEnterFocusMode }: CommunicationAreaProps) => {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const { isListening, toggleListening, transcript, isSupported: voiceSupported } = useVoiceCommands({
    onCommand: (command) => {
      setInputValue(command);
    }
  });
  
  const { sendSimpleMessage, isLoading: aiLoading } = useAIChat();
  const { speak, isSpeaking, isReady: ttsReady, stop: stopSpeaking } = useKokoroTTS();

  const getWaveformState = (): 'idle' | 'thinking' | 'speaking' => {
    if (isSpeaking) return 'speaking';
    if (aiLoading) return 'thinking';
    return 'idle';
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (transcript) {
      setInputValue(transcript);
    }
  }, [transcript]);

  const handleSend = async () => {
    if (!inputValue.trim() || aiLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue.trim();
    setInputValue('');

    try {
      const history = messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));
      const response = await sendSimpleMessage(currentInput, history);
      
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (ttsReady && soundEnabled) {
        await speak(response);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: t('chat.error'),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleSound = () => {
    if (isSpeaking) stopSpeaking();
    setSoundEnabled(!soundEnabled);
  };

  const handleAttachClick = () => {
    toast({ title: t('feature.coming_soon'), description: 'Attach files' });
  };

  const handleMicClick = () => {
    if (voiceSupported) {
      toggleListening();
    } else {
      toast({ title: t('feature.coming_soon'), description: 'Voice commands' });
    }
  };

  return (
    <div className="flex flex-col h-full justify-end">
      {/* Waveform at the top */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 z-10">
        <VoiceWaveform state={getWaveformState()} />
      </div>

      {/* Messages area - positioned at bottom with limited height */}
      <div className="flex flex-col justify-end px-4 pb-[120px]">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-4"
          >
            <h2 className="text-xl font-display font-light text-foreground/80 mb-2">
              <span className="text-primary font-semibold">EQuity</span>Labs
            </h2>
            <p className="text-muted-foreground/60 text-sm">
              {t('chat.start')}
            </p>
          </motion.div>
        ) : (
          <div className="max-h-[40vh] overflow-y-auto scrollbar-thin mb-4">
            <div className="space-y-4 max-w-2xl mx-auto">
              {messages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-primary/20 text-foreground/90 border border-primary/30'
                        : 'bg-muted/30 text-foreground/80 border border-border/20'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="chat-markdown prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* Fixed input area at bottom */}
      <div className="absolute bottom-6 left-0 right-0 px-4">
        <motion.div
          animate={{
            scale: isFocused ? 1.01 : 1,
            boxShadow: isFocused 
              ? '0 0 30px rgba(0, 255, 255, 0.1)' 
              : '0 0 0px rgba(0, 255, 255, 0)',
          }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-3 bg-card/50 backdrop-blur-md rounded-2xl p-3 border border-border/30 max-w-2xl mx-auto"
        >
          {/* Sound toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSound}
            className={`h-10 w-10 rounded-xl transition-all duration-300 ${
              soundEnabled
                ? 'text-primary bg-primary/10 hover:bg-primary/20'
                : 'text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted/20'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>

          {/* Input */}
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={t('chat.placeholder')}
            disabled={aiLoading}
            className="flex-1 bg-transparent border-none focus-visible:ring-0 text-foreground/90 text-sm font-display placeholder:text-muted-foreground/30 h-10"
          />

          {/* Voice button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleMicClick}
            className={`h-10 w-10 rounded-xl transition-all hover:bg-muted/20 ${
              isListening 
                ? 'bg-primary/20 text-primary' 
                : 'text-muted-foreground/50 hover:text-foreground'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>

          {/* File upload */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAttachClick}
            className="h-10 w-10 rounded-xl text-muted-foreground/50 hover:text-foreground hover:bg-muted/20"
          >
            <Paperclip className="w-5 h-5" />
          </Button>

          {/* Focus mode button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onEnterFocusMode}
            className="h-10 w-10 rounded-xl text-muted-foreground/50 hover:text-primary hover:bg-primary/10"
          >
            <Maximize2 className="w-5 h-5" />
          </Button>

          {/* Send button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSend}
            disabled={!inputValue.trim() || aiLoading}
            className="h-10 w-10 rounded-xl bg-primary/20 text-primary hover:bg-primary/30 disabled:opacity-30"
          >
            {aiLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
