import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface VoiceRecorderProps {
  onTranscription: (text: string) => void;
  language?: string;
}

export function VoiceRecorder({ onTranscription, language }: VoiceRecorderProps) {
  const { t, language: appLanguage } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const transcribeMutation = trpc.ai.transcribeAudio.useMutation({
    onSuccess: (data) => {
      onTranscription(data.transcription);
      toast.success("Trascrizione completata");
      setAudioBlob(null);
    },
    onError: (error) => {
      toast.error("Errore nella trascrizione: " + error.message);
    },
  });

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      toast.error("Impossibile accedere al microfono");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;

    // Convert blob to base64 and upload
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(",")[1];
      
      // For now, we'll use a data URL approach
      // In production, you'd upload to S3 first
      const audioUrl = `data:audio/webm;base64,${base64}`;
      
      transcribeMutation.mutate({
        audioUrl,
        language: language || appLanguage,
      });
    };
    reader.readAsDataURL(audioBlob);
  };

  return (
    <div className="flex items-center gap-2">
      {!isRecording && !audioBlob && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={startRecording}
          className="gap-2"
        >
          <Mic className="h-4 w-4" />
          {t("voice.record")}
        </Button>
      )}

      {isRecording && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={stopRecording}
          className="gap-2 animate-pulse"
        >
          <Square className="h-4 w-4" />
          {t("voice.stop")}
        </Button>
      )}

      {audioBlob && !isRecording && (
        <div className="flex items-center gap-2">
          <audio src={URL.createObjectURL(audioBlob)} controls className="h-8" />
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleTranscribe}
            disabled={transcribeMutation.isPending}
            className="gap-2"
          >
            {transcribeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("ai.transcribing")}
              </>
            ) : (
              t("voice.transcribe")
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setAudioBlob(null)}
          >
            {t("common.cancel")}
          </Button>
        </div>
      )}
    </div>
  );
}
