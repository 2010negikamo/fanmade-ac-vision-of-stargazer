using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;

[assembly: AssemblyTitle("ARMORED CORE VISION OF STARGAZER")]
[assembly: AssemblyProduct("ARMORED CORE VISION OF STARGAZER")]
[assembly: AssemblyDescription("ARMORED CORE VISION OF STARGAZER")]
[assembly: AssemblyVersion("3.7.1.0")]
[assembly: AssemblyFileVersion("3.7.1.0")]

class Program
{
    [STAThread]
    static void Main()
    {
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string indexPath = Path.Combine(baseDir, "index.html");
        if (!File.Exists(indexPath)) return;

        string fileUri = new Uri(indexPath).AbsoluteUri;
        string[] edgePaths = new string[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe")
        };

        foreach (string edge in edgePaths)
        {
            if (File.Exists(edge))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = edge,
                    Arguments = "--app=\"" + fileUri + "\" --start-maximized",
                    WorkingDirectory = baseDir,
                    UseShellExecute = false
                });
                return;
            }
        }

        Process.Start(new ProcessStartInfo
        {
            FileName = indexPath,
            WorkingDirectory = baseDir,
            UseShellExecute = true
        });
    }
}
