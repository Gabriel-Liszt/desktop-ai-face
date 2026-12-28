# Diz ao rosto onde estao os botoes e textos perto do cursor. Saida: "tipo x y largura". O nome do botao so e usado aqui, para saber se e arriscado, e e descartado.
param([int]$dono)
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes,WindowsBase
Add-Type -TypeDefinition @'
using System;using System.Text;using System.Runtime.InteropServices;
public static class O{
 [StructLayout(LayoutKind.Sequential)]public struct P{public int x,y;}
 [StructLayout(LayoutKind.Sequential)]public struct R{public int l,t,r,b;}
 [StructLayout(LayoutKind.Sequential)]public struct CI{public int size,flags;public IntPtr cur;public P pt;}
 [StructLayout(LayoutKind.Sequential)]public struct GT{public int size,flags;public IntPtr a,f,c,m,s,car;public R rc;}
 [DllImport("user32.dll")]static extern bool GetCursorInfo(ref CI c);
 [DllImport("user32.dll")]static extern IntPtr LoadCursor(IntPtr h,int n);
 [DllImport("user32.dll")]static extern IntPtr WindowFromPoint(P p);
 [DllImport("user32.dll")]static extern IntPtr GetAncestor(IntPtr h,uint f);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll")]static extern bool GetGUIThreadInfo(uint t,ref GT g);
 [DllImport("user32.dll")]static extern bool ClientToScreen(IntPtr h,ref P p);
 [DllImport("user32.dll")]static extern bool SetProcessDpiAwarenessContext(IntPtr v);
 [DllImport("user32.dll")]static extern IntPtr SetThreadDpiAwarenessContext(IntPtr v);
 static IntPtr mao=LoadCursor(IntPtr.Zero,32649),txt=LoadCursor(IntPtr.Zero,32513);
 public static int X,Y,Forma;public static string Classe="";public static uint Pid;
 public static void Dpi(){SetProcessDpiAwarenessContext((IntPtr)(-4));SetThreadDpiAwarenessContext((IntPtr)(-4));}
 public static void Le(){SetThreadDpiAwarenessContext((IntPtr)(-4));var c=new CI();c.size=Marshal.SizeOf(typeof(CI));GetCursorInfo(ref c);X=c.pt.x;Y=c.pt.y;Forma=c.cur==mao?1:c.cur==txt?2:0;
  var w=GetAncestor(WindowFromPoint(c.pt),2);var s=new StringBuilder(120);GetClassName(w,s,120);Classe=s.ToString();GetWindowThreadProcessId(w,out Pid);}
 public static int[] Caret(){var g=new GT();g.size=Marshal.SizeOf(typeof(GT));if(!GetGUIThreadInfo(0,ref g)||g.car==IntPtr.Zero)return null;var p=new P();p.x=g.rc.l;p.y=g.rc.t;ClientToScreen(g.car,ref p);return new[]{p.x,p.y};}
}
'@
[O]::Dpi()
$ax=-1;$ay=-1;$vx=-1;$vy=-1;$cx=-1;$cy=-1;$n=0;$ult=$null
$ri='exclu|apag|delet|remov|desinstal|format|encerr|descart|cancel|fechar|close|uninstall|discard'
$bo='salvar|save|enviar|send|ok$|conclu|pronto|criar|abrir|permitir|aceitar|done|next|avan'
while($true){
 Start-Sleep -Milliseconds 220
 if(($n++ % 20) -eq 0 -and -not (Get-Process -Id $dono -ErrorAction SilentlyContinue)){exit}
 try{
  $c=[O]::Caret();if($c){if($cx -ge 0 -and ($c[0] -ne $cx -or $c[1] -ne $cy)){[Console]::Out.WriteLine("digitando $($c[0]) $($c[1]) 60")};$cx=$c[0];$cy=$c[1]}
  [O]::Le();$x=[O]::X;$y=[O]::Y
  if($x -eq $ax -and $y -eq $ay -and ($x -ne $vx -or $y -ne $vy)){ # parou em cima de algo novo
   $vx=$x;$vy=$y;if([O]::Pid -eq $dono){continue}
   $f=[O]::Forma
   if($f -eq 1){[Console]::Out.WriteLine("botao $x $y 60")}
   elseif($f -eq 2){[Console]::Out.WriteLine("texto $x $y 260")}
   elseif([O]::Classe -notmatch 'Chrome_WidgetWin|MozillaWindow'){ # navegadores ficam so com a forma do cursor, para nao deixa-los lentos
    $e=[System.Windows.Automation.AutomationElement]::FromPoint((New-Object System.Windows.Point $x,$y));$i=$e.Current
    $t=$i.ControlType.ProgrammaticName -replace 'ControlType\.',''
    if($t -match '^(Button|SplitButton|MenuItem|Hyperlink|CheckBox|RadioButton|TabItem|ListItem|ComboBox|TreeItem)$'){
     $r=$i.BoundingRectangle;$k='botao';if($t -match 'Button|MenuItem|Hyperlink'){$m=$i.Name;if($m -match $ri){$k='perigo'}elseif($m -match $bo){$k='bom'};$m=$null}
     [Console]::Out.WriteLine("$k $([int]($r.X+$r.Width/2)) $([int]($r.Y+$r.Height/2)) $([int]$r.Width)")}
    elseif($t -match '^(Edit|Document|Text)$' -and -not $i.IsPassword){[Console]::Out.WriteLine("texto $x $y 260")}
   }
  }
  $ax=$x;$ay=$y
 }catch{}
}
