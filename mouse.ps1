# Mouse, teclado e tela. Lê um pedido JSON por linha e responde uma linha. Fica vivo enquanto o assistente vive.
[Console]::InputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Drawing,System.Windows.Forms
Add-Type -TypeDefinition @'
using System;using System.Text;using System.Runtime.InteropServices;using System.Threading;
public static class U{
 [StructLayout(LayoutKind.Sequential)]public struct P{public int x,y;}
 [StructLayout(LayoutKind.Sequential)]public struct MI{public int dx,dy;public uint data,flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Sequential)]public struct KI{public ushort vk,scan;public uint flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Explicit)]public struct IU{[FieldOffset(0)]public MI mi;[FieldOffset(0)]public KI ki;}
 [StructLayout(LayoutKind.Sequential)]public struct IN{public uint type;public IU u;}
 [DllImport("user32.dll",SetLastError=true)]static extern uint SendInput(uint n,IN[] i,int s);
 [DllImport("user32.dll")]static extern bool SetCursorPos(int x,int y);
 [DllImport("user32.dll")]static extern IntPtr WindowFromPoint(P p);
 [DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")]static extern IntPtr GetAncestor(IntPtr h,uint f);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")]public static extern int GetSystemMetrics(int i);
 [DllImport("user32.dll")]static extern bool SetProcessDpiAwarenessContext(IntPtr v);
 [DllImport("user32.dll")]static extern IntPtr SetThreadDpiAwarenessContext(IntPtr v);
 public static void Dpi(){SetProcessDpiAwarenessContext((IntPtr)(-4));SetThreadDpiAwarenessContext((IntPtr)(-4));}
 public static IntPtr Em(int x,int y){P p;p.x=x;p.y=y;return GetAncestor(WindowFromPoint(p),2);}
 public static uint Pid(IntPtr h){uint p;GetWindowThreadProcessId(h,out p);return p;}
 public static string Titulo(IntPtr h){var s=new StringBuilder(300);GetWindowText(h,s,300);return s.ToString();}
 static void Manda(IN i){if(SendInput(1,new[]{i},Marshal.SizeOf(typeof(IN)))==0)throw new Exception("O Windows bloqueou esta acao (janela de administrador?).");}
 static void M(uint f,int d){var i=new IN();i.type=0;i.u.mi.flags=f;i.u.mi.data=(uint)d;Manda(i);}
 public static void Vai(int x,int y){SetCursorPos(x,y);M(1,0);Thread.Sleep(60);}
 public static void Clica(string b,int n){uint d=b=="direito"?8u:2u;for(int k=0;k<n;k++){M(d,0);Thread.Sleep(30);M(d*2,0);Thread.Sleep(60);}}
 public static void Arrasta(int x,int y,int a,int b){Vai(x,y);M(2,0);Thread.Sleep(120);for(int k=1;k<=20;k++){SetCursorPos(x+(a-x)*k/20,y+(b-y)*k/20);M(1,0);Thread.Sleep(15);}Thread.Sleep(120);M(4,0);}
 public static void Roda(int n,bool h){int s=n<0?-1:1;for(int k=0;k<Math.Abs(n);k++){M(h?0x1000u:0x800u,120*s);Thread.Sleep(25);}}
 static void K(ushort vk,ushort sc,uint f){var i=new IN();i.type=1;i.u.ki.vk=vk;i.u.ki.scan=sc;i.u.ki.flags=f;Manda(i);}
 static bool Ext(ushort v){return (v>=33&&v<=46)||v==91||v==93;}
 public static void Letra(char c){K(0,c,4);K(0,c,6);Thread.Sleep(6);}
 public static void Combo(int[] v){foreach(var k in v){K((ushort)k,0,Ext((ushort)k)?1u:0u);Thread.Sleep(15);}Array.Reverse(v);foreach(var k in v)K((ushort)k,0,(Ext((ushort)k)?1u:0u)|2u);}
}
'@
[U]::Dpi()
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$AE=[Windows.Automation.AutomationElement]
$MAX=1456
function Quadro{$x=[U]::GetSystemMetrics(76);$y=[U]::GetSystemMetrics(77);$w=[U]::GetSystemMetrics(78);$h=[U]::GetSystemMetrics(79);@{x=$x;y=$y;w=$w;h=$h;k=[Math]::Max(1.0,[Math]::Max($w,$h)/$MAX)}}
function Real($p,$q){if($p.x -lt 0 -or $p.y -lt 0 -or $p.x -gt $q.w/$q.k -or $p.y -gt $q.h/$q.k){throw 'Ponto fora da tela.'};,@([int]($q.x+$p.x*$q.k),[int]($q.y+$p.y*$q.k))}
function Janela($h){$i=[U]::Pid($h);$n='';try{$n=(Get-Process -Id $i -ErrorAction Stop).ProcessName}catch{};@{pid=$i;proc=$n;titulo=[U]::Titulo($h)}}
# Janelas em que as mãos não mexem: o próprio cartão de autorização, o Claude, terminais e ferramentas do sistema
function Trava($h){
  $j=Janela $h
  if($j.pid -eq [int]$env:DONO){throw 'Esse ponto está no seu próprio rosto. Você não pode clicar nem digitar em si mesmo; clique antes na janela certa.'}
  if($j.proc -match '^(claude|Desktop AI Face)$'){throw 'Não mexo no app do Claude: autorizações ali são só da pessoa.'}
  if($j.proc -match '^(WindowsTerminal|OpenConsole|conhost|cmd|powershell|powershell_ise|pwsh|wsl|bash|mintty|regedit|mmc|SecHealthUI|1Password|Bitwarden|KeePass\w*)$'){throw "Não uso mouse nem teclado em $($j.proc). Para comandos, use a ferramenta PowerShell, que pede confirmação."}
  if($j.proc -eq 'explorer' -and $j.titulo -match '^(Executar|Run)$'){throw 'Não uso a janela Executar. Use a ferramenta abrir.'}
  $j}
$FINAL='^\W*(enviar|envie|send|publicar|publish|postar|post|tweet|comprar|compre|buy|pagar|pay|finalizar|checkout|fechar pedido|fazer pedido|place order|excluir|apagar|delete|remover|remove|esvaziar|empty|confirmar|confirm|aceit|accept|agree|concord|instalar|install|desinstalar|uninstall|assinar|subscribe|inscrever|transferir|transfer|permitir|allow|autorizar|authorize|submit|sair da conta|sign out|log ?out|formatar|redefinir|reset|limpar tudo|substituir|replace|não salvar|don.t save|sim$|yes$)'
$CHAT='whatsapp|telegram|discord|slack|teams|messenger|instagram|outlook|gmail|signal|thunderbird|linkedin|facebook|direct'
function Final($p,$m){if(-not $p.passo_final){throw "$m Se é isso mesmo que a pessoa quer, repita com passo_final verdadeiro: ela vai confirmar com um clique."}}
function Elem($e){$c=$e.Current;$t=$c.ControlType.ProgrammaticName -replace 'ControlType\.','';$n=($c.Name -replace '\s+',' ').Trim();@{tipo=$t;nome=$n}}
function Faz($p){
  $q=Quadro
  switch($p.acao){
    'tela'{
      if($p.largura -and $p.altura){$a=Real $p $q;$w=[int]($p.largura*$q.k);$h=[int]($p.altura*$q.k)}else{$a=@($q.x,$q.y);$w=$q.w;$h=$q.h}
      $w=[Math]::Max(20,[Math]::Min($w,$q.x+$q.w-$a[0]));$h=[Math]::Max(20,[Math]::Min($h,$q.y+$q.h-$a[1]))
      $b=New-Object Drawing.Bitmap $w,$h;$g=[Drawing.Graphics]::FromImage($b);$g.CopyFromScreen($a[0],$a[1],0,0,$b.Size);$g.Dispose()
      $f=[Math]::Max($w,$h)/$MAX;if($f -gt 1){$s=New-Object Drawing.Bitmap ([int]($w/$f)),([int]($h/$f));$g=[Drawing.Graphics]::FromImage($s);$g.InterpolationMode='HighQualityBicubic';$g.DrawImage($b,0,0,$s.Width,$s.Height);$g.Dispose();$b.Dispose();$b=$s}
      $m=New-Object IO.MemoryStream;$b.Save($m,[Drawing.Imaging.ImageFormat]::Png);$r=@{b64=[Convert]::ToBase64String($m.ToArray());w=$b.Width;h=$b.Height};$b.Dispose();return $r}
    'elementos'{
      $h=[U]::GetForegroundWindow();$j=Janela $h;if($j.pid -eq [int]$env:DONO){throw 'A janela da frente é o seu rosto. Clique antes na janela certa.'}
      $r=$AE::FromHandle($h);$c=New-Object Windows.Automation.CacheRequest
      foreach($x in 'NameProperty','ControlTypeProperty','BoundingRectangleProperty','IsOffscreenProperty','IsPasswordProperty','IsEnabledProperty'){$c.Add($AE::$x)}
      # navegadores só montam a lista depois da primeira consulta
      for($v=0;$v -lt 4;$v++){$o=$c.Activate();try{$l=$r.FindAll('Descendants',(New-Object Windows.Automation.PropertyCondition($AE::IsControlElementProperty,$true)))}finally{$o.Dispose()}
        if(@($l|Where-Object{$_.Cached.ControlType.ProgrammaticName -match 'Button|Edit|Hyperlink|ListItem'}).Count -gt 3){break};Start-Sleep -Milliseconds 500}
      $s=New-Object Text.StringBuilder;[void]$s.AppendLine("Janela: $($j.titulo) ($($j.proc))");$n=0
      foreach($e in $l){$i=$e.Cached;$t=$i.ControlType.ProgrammaticName -replace 'ControlType\.','';if($i.IsOffscreen -or $t -notmatch '^(Button|Edit|Document|Hyperlink|MenuItem|ListItem|TabItem|CheckBox|RadioButton|ComboBox|TreeItem|SplitButton|DataItem)$'){continue}
        $b=$i.BoundingRectangle;if($b.IsEmpty -or $b.Width -lt 3){continue};$nm=($i.Name -replace '\s+',' ').Trim();if($nm.Length -gt 80){$nm=$nm.Substring(0,80)};if(-not $nm -and $t -notmatch 'Edit|Document'){continue}
        if($p.busca -and $nm -notlike "*$($p.busca)*"){continue}
        [void]$s.AppendLine("$t `"$nm`" x=$([int](($b.X+$b.Width/2-$q.x)/$q.k)) y=$([int](($b.Y+$b.Height/2-$q.y)/$q.k))$(if($i.IsPassword){' [senha]'})$(if(-not $i.IsEnabled){' [desativado]'})");if(++$n -ge 150){[void]$s.AppendLine('(há mais; use busca)');break}}
      return @{texto=$s.ToString()}}
    'clicar'{
      $a=Real $p $q;$j=Trava ([U]::Em($a[0],$a[1]));$e=$null
      try{$e=Elem ($AE::FromPoint((New-Object Windows.Point $a[0],$a[1])))}catch{}
      if($e -and $e.nome.Length -lt 60 -and $e.tipo -match 'Button|Hyperlink|MenuItem|Text|Image|Custom|Group|ListItem' -and $e.nome -match $FINAL){Final $p "Este ponto é `"$($e.nome)`"."}
      [U]::Vai($a[0],$a[1]);[U]::Clica([string]$p.botao,$(if($p.duplo){2}else{1}));Start-Sleep -Milliseconds 350
      $x="Cliquei em $($j.proc)";if($e -and $e.nome){$x+=", $($e.tipo) `"$($e.nome.Substring(0,[Math]::Min(80,$e.nome.Length)))`""};return @{texto="$x. Janela da frente: $([U]::Titulo([U]::GetForegroundWindow()))"}}
    'arrastar'{$a=Real $p $q;$b=Real @{x=$p.ate_x;y=$p.ate_y} $q;[void](Trava ([U]::Em($a[0],$a[1])));[void](Trava ([U]::Em($b[0],$b[1])));[U]::Arrasta($a[0],$a[1],$b[0],$b[1]);return @{texto='Arrastei.'}}
    'rolar'{$a=Real $p $q;[void](Trava ([U]::Em($a[0],$a[1])));[U]::Vai($a[0],$a[1]);$n=[Math]::Max(1,[Math]::Min(30,[int]$p.passos));$h=$p.direcao -match 'esquerda|direita';if($p.direcao -match 'baixo|esquerda'){$n=-$n};[U]::Roda($n,$h);Start-Sleep -Milliseconds 300;return @{texto='Rolei.'}}
    'digitar'{
      $w=[U]::GetForegroundWindow();$j=Trava $w;if($j.proc -match '^(SearchHost|StartMenuExperienceHost)$'){throw 'Para abrir programas, use a ferramenta abrir.'}
      try{if($AE::FocusedElement.Current.IsPassword){$sen=$true}}catch{};if($sen){throw 'É um campo de senha. Senhas são só da pessoa: peça que ela digite.'}
      $t=[string]$p.texto -replace "`r",'';if($t.Length -gt 5000){throw 'Texto longo demais; divida.'}
      if($t.Contains("`n") -and ($j.proc+' '+$j.titulo) -match $CHAT){Final $p 'Quebra de linha aqui pode enviar a mensagem.'}
      $k=0;foreach($c in $t.ToCharArray()){if(($k++ % 20) -eq 0 -and [U]::GetForegroundWindow() -ne $w){throw "A janela mudou no meio; digitei só $($k-1) letras."};if($c -eq "`n"){[U]::Combo(@(13))}elseif($c -eq "`t"){[U]::Combo(@(9))}else{[U]::Letra($c)}}
      return @{texto="Digitei em `"$($j.titulo)`"."}}
    'tecla'{
      $j=Trava ([U]::GetForegroundWindow());$N=@{ctrl=17;shift=16;alt=18;win=91;enter=13;esc=27;tab=9;espaco=32;backspace=8;delete=46;insert=45;home=36;end=35;pageup=33;pagedown=34;cima=38;baixo=40;esquerda=37;direita=39}
      $L=@(([string]$p.teclas).ToLower() -split '\+' | ForEach-Object {$_.Trim()});$v=@();foreach($x in $L){if($N.ContainsKey($x)){$v+=$N[$x]}elseif($x -match '^[a-z0-9]$'){$v+=[int][char]$x.ToUpper()}elseif($x -match '^f([1-9]|1[0-2])$'){$v+=111+[int]$Matches[1]}else{throw "Não conheço a tecla $x."}}
      $s=($L|Sort-Object) -join '+'
      if($L -contains 'win' -and $s -notmatch '^(d\+win|e\+win|tab\+win|(cima|baixo|esquerda|direita)\+win)$'){throw 'Esse atalho do Windows não é permitido.'}
      if($s -eq 'alt+ctrl+espaco'){throw 'Esse atalho é do seu próprio rosto.'}
      if($s -eq 'enter+' -or ($L -contains 'enter' -and ($j.proc+' '+$j.titulo) -match $CHAT)){Final $p 'Enter aqui pode enviar a mensagem.'}
      if($s -eq 'alt+f4' -or $s -eq 'delete+shift' -or ($L -contains 'delete' -and $j.proc -eq 'explorer')){Final $p 'Isso fecha ou apaga algo.'}
      if($L -contains 'enter'){$fe=$null;try{$fe=Elem $AE::FocusedElement}catch{};if($fe -and $fe.tipo -match 'Button|Hyperlink|MenuItem' -and $fe.nome -match $FINAL){Final $p "O foco está em `"$($fe.nome)`"."}}
      [U]::Combo([int[]]$v);Start-Sleep -Milliseconds 300;return @{texto="Apertei $($p.teclas). Janela da frente: $([U]::Titulo([U]::GetForegroundWindow()))"}}
  }
  throw 'Ação desconhecida.'
}
[Console]::Out.WriteLine('{"pronto":true}')
while($null -ne ($l=[Console]::In.ReadLine())){
  try{$p=$l|ConvertFrom-Json;$r=Faz $p;$r.id=$p.id}catch{$r=@{id=$p.id;erro=[string]$_.Exception.Message}}
  [Console]::Out.WriteLine(($r|ConvertTo-Json -Compress));[Console]::Out.Flush()
}
