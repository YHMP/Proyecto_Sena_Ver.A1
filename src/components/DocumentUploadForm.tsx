import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, X } from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword"
];

const formSchema = z.object({
  candidateName: z.string().trim().min(2, {
    message: "El nombre debe tener al menos 2 caracteres.",
  }).max(100, {
    message: "El nombre no puede exceder 100 caracteres.",
  }),
  email: z.string().trim().email({
    message: "Por favor ingresa un email válido.",
  }).max(255, {
    message: "El email no puede exceder 255 caracteres.",
  }),
  position: z.string().trim().min(2, {
    message: "La posición debe tener al menos 2 caracteres.",
  }).max(100, {
    message: "La posición no puede exceder 100 caracteres.",
  }),
  notes: z.string().trim().max(1000, {
    message: "Las notas no pueden exceder 1000 caracteres.",
  }).optional(),
  resume: z
    .instanceof(FileList)
    .refine((files) => files.length > 0, "Por favor adjunta un CV.")
    .refine(
      (files) => files[0]?.size <= MAX_FILE_SIZE,
      "El archivo no debe superar 5MB."
    )
    .refine(
      (files) => ACCEPTED_FILE_TYPES.includes(files[0]?.type),
      "Solo se aceptan archivos PDF o DOCX."
    ),
  coverLetter: z
    .instanceof(FileList)
    .optional()
    .refine(
      (files) => !files || files.length === 0 || files[0]?.size <= MAX_FILE_SIZE,
      "El archivo no debe superar 5MB."
    )
    .refine(
      (files) => !files || files.length === 0 || ACCEPTED_FILE_TYPES.includes(files[0]?.type),
      "Solo se aceptan archivos PDF o DOCX."
    ),
});

export function DocumentUploadForm() {
  const { toast } = useToast();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coverLetterFile, setCoverLetterFile] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      candidateName: "",
      email: "",
      position: "",
      notes: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Formulario enviado:", {
      ...values,
      resume: resumeFile?.name,
      coverLetter: coverLetterFile?.name,
    });

    toast({
      title: "Documentos recibidos",
      description: `Los documentos de ${values.candidateName} han sido procesados correctamente.`,
    });

    // Resetear formulario
    form.reset();
    setResumeFile(null);
    setCoverLetterFile(null);
  }

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: any,
    setFile: (file: File | null) => void
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFile(files[0]);
      field.onChange(files);
    }
  };

  const removeFile = (
    field: any,
    setFile: (file: File | null) => void
  ) => {
    setFile(null);
    field.onChange(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-card rounded-lg border border-border shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Formulario de Reclutamiento</h2>
        <p className="text-muted-foreground mt-2">
          Completa la información del candidato y adjunta los documentos requeridos
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="candidateName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Candidato</FormLabel>
                <FormControl>
                  <Input placeholder="Juan Pérez" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="juan@ejemplo.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Posición a la que Aplica</FormLabel>
                <FormControl>
                  <Input placeholder="Desarrollador Frontend" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="resume"
            render={({ field: { onChange, value, ...field } }) => (
              <FormItem>
                <FormLabel>CV / Currículum (PDF o DOCX) *</FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    {!resumeFile ? (
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer bg-secondary/20 hover:bg-secondary/30 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                          <p className="mb-2 text-sm text-muted-foreground">
                            <span className="font-semibold">Click para subir</span> o arrastra el archivo
                          </p>
                          <p className="text-xs text-muted-foreground">PDF o DOCX (máx. 5MB)</p>
                        </div>
                        <Input
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleFileChange(e, { onChange }, setResumeFile)}
                          {...field}
                        />
                      </label>
                    ) : (
                      <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <span className="text-sm font-medium text-foreground">{resumeFile.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(resumeFile.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile({ onChange }, setResumeFile)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormDescription>
                  Archivo obligatorio. Formatos aceptados: PDF, DOC, DOCX
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="coverLetter"
            render={({ field: { onChange, value, ...field } }) => (
              <FormItem>
                <FormLabel>Carta de Presentación (Opcional)</FormLabel>
                <FormControl>
                  <div className="space-y-2">
                    {!coverLetterFile ? (
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer bg-secondary/20 hover:bg-secondary/30 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                          <p className="mb-2 text-sm text-muted-foreground">
                            <span className="font-semibold">Click para subir</span> o arrastra el archivo
                          </p>
                          <p className="text-xs text-muted-foreground">PDF o DOCX (máx. 5MB)</p>
                        </div>
                        <Input
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleFileChange(e, { onChange }, setCoverLetterFile)}
                          {...field}
                        />
                      </label>
                    ) : (
                      <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <span className="text-sm font-medium text-foreground">{coverLetterFile.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(coverLetterFile.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile({ onChange }, setCoverLetterFile)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </FormControl>
                <FormDescription>
                  Archivo opcional. Formatos aceptados: PDF, DOC, DOCX
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Notas Adicionales (Opcional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Información adicional sobre el candidato..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Cualquier información adicional relevante sobre el candidato
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full">
            Enviar Documentos
          </Button>
        </form>
      </Form>
    </div>
  );
}
