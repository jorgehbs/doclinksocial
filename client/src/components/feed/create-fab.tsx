import React from 'react';
import { Plus, Filter, Image as ImageIcon, FileText, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface CreateFabProps {
  onPostCreate?: () => void;
}

export function CreateFab({ onPostCreate }: CreateFabProps) {
  const [open, setOpen] = React.useState(false);
  const [modalType, setModalType] = React.useState<'post' | 'poll' | 'article' | null>(null);

  const handleOpen = (type: 'post' | 'poll' | 'article') => {
    setModalType(type);
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setTimeout(() => setModalType(null), 150);
  };

  return (
    <>
      <div className="fixed bottom-20 right-4 flex gap-3 items-center z-50">
        <Button 
          size="icon" 
          className="h-12 w-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg"
        >
          <Filter className="h-6 w-6" />
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              size="icon" 
              className="h-14 w-14 rounded-full bg-green-600 hover:bg-green-700 text-white shadow-lg"
            >
              <Plus className="h-8 w-8" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 mb-2 p-2">
            <DropdownMenuItem className="gap-3 py-3 cursor-pointer" onClick={() => handleOpen('post')}>
              <ImageIcon className="h-5 w-5" />
              <span className="text-base">Post</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 py-3 cursor-pointer" onClick={() => handleOpen('poll')}>
              <CheckSquare className="h-5 w-5" />
              <span className="text-base">Enquete</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 py-3 cursor-pointer" onClick={() => handleOpen('article')}>
              <FileText className="h-5 w-5" />
              <span className="text-base">Artigo</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px] p-0 gap-0 overflow-hidden bg-white">
          <DialogHeader className="p-4 border-b border-border">
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
              {modalType === 'post' && <><ImageIcon className="h-5 w-5" /> Criar Post</>}
              {modalType === 'poll' && <><CheckSquare className="h-5 w-5" /> Criar Enquete</>}
              {modalType === 'article' && <><FileText className="h-5 w-5" /> Compartilhar Artigo</>}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 overflow-y-auto max-h-[80vh]">
            {modalType === 'post' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">📝</span> Conteúdo do Post
                  </Label>
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Descrição *</Label>
                    <Textarea 
                      placeholder="Compartilhe conhecimento, casos clínicos, discussões médicas..."
                      className="min-h-[120px] resize-none border-teal-500/50 focus-visible:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">🖼️</span> Imagem
                  </Label>
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Selecionar imagem *</Label>
                    <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-secondary/20 transition-colors">
                      <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Clique para selecionar uma imagem</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {modalType === 'poll' && (
              <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">❓</span> Pergunta da Enquete
                  </Label>
                  <div className="space-y-1">
                    <Label className="text-sm font-medium">Sua pergunta *</Label>
                    <Textarea 
                      placeholder="Faça uma pergunta para colegas médicos..."
                      className="min-h-[100px] resize-none border-teal-500/50 focus-visible:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">📋</span> Opções de Resposta
                  </Label>
                  <div className="space-y-3">
                    <Input placeholder="Opção 1" className="border-teal-500/30" />
                    <Input placeholder="Opção 2" className="border-teal-500/30" />
                    <Button variant="outline" className="w-full border-dashed border-primary text-primary hover:bg-primary/5">
                      + Adicionar opção
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">🏷️</span> Assunto
                  </Label>
                  <Label className="text-sm font-medium">Adicionar assuntos</Label>
                  <div className="relative">
                    <Input placeholder="Ex: cardiologia, pediatria, etc." className="pr-10 border-teal-500/50" />
                    <Button size="sm" className="absolute right-1 top-1 h-7 w-7 rounded-full p-0" variant="ghost">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground italic">Digite um assunto e clique em "+" para adicionar</p>
                </div>
              </div>
            )}
            
            {modalType === 'article' && (
              <div className="space-y-6">
                 <div className="space-y-2">
                   <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">📄</span> Informações do Artigo
                  </Label>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Título do artigo *</Label>
                      <Input placeholder="Ex: Novas diretrizes para tratamento..." className="border-teal-500/50" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Descrição (opcional)</Label>
                      <Textarea placeholder="Breve descrição sobre o artigo e sua relevância..." className="h-24 resize-none border-teal-500/50" />
                    </div>
                  </div>
                </div>

                 <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-base font-semibold">
                    <span className="text-xl">📎</span> Arquivo PDF
                  </Label>
                   <div className="space-y-1">
                    <Label className="text-sm font-medium">Selecionar arquivo PDF *</Label>
                    <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-secondary/20 transition-colors">
                      <FileText className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Clique para selecionar um PDF</span>
                    </div>
                     <p className="text-xs text-muted-foreground italic mt-1">Apenas arquivos PDF são aceitos</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-border bg-gray-50 flex flex-col gap-3">
             <div className="grid grid-cols-1 gap-3">
                <Button variant="secondary" className="w-full bg-slate-500 hover:bg-slate-600 text-white" onClick={closeDialog}>
                  Cancelar
                </Button>
                <Button className="w-full bg-gray-300 text-gray-500 hover:bg-gray-400 cursor-not-allowed" disabled>
                  Publicar
                </Button>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
