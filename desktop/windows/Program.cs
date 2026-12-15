// CraftDora Studio for Windows – a small native window around the web studio (docs/index.html).
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3 (see LICENSE).
//
// The page is unpacked to %LOCALAPPDATA%\CraftDora\app and served as https://app.craftdora/ through
// WebView2, so local storage and IndexedDB (recent projects, progress, paint stash) persist.
// WebView2 itself provides the file picker, printing and dialogs; downloads get a Save dialog.

using System;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace CraftDora
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            ApplicationConfiguration.Initialize();
            Application.Run(new MainForm());
        }
    }

    internal sealed class MainForm : Form
    {
        private const string Host = "app.craftdora";
        private readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill };
        private static readonly bool Hungarian = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "hu";

        public MainForm()
        {
            Text = "CraftDora";
            ClientSize = new Size(1280, 820);
            MinimumSize = new Size(800, 600);
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(0xEF, 0xE8, 0xDC);
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            web.DefaultBackgroundColor = BackColor;
            Controls.Add(web);
            Load += async (s, e) => await InitAsync();
        }

        private async Task InitAsync()
        {
            string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CraftDora");
            string site = Path.Combine(root, "app");
            Directory.CreateDirectory(site);
            using (Stream src = Assembly.GetExecutingAssembly().GetManifestResourceStream("index.html"))
            using (FileStream dst = File.Create(Path.Combine(site, "index.html")))
                src.CopyTo(dst);

            try
            {
                var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(root, "WebView2"));
                await web.EnsureCoreWebView2Async(env);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                MessageBox.Show(this,
                    Hungarian
                        ? "A CraftDora a Microsoft Edge WebView2 futtatókörnyezetet használja, ami ezen a gépen hiányzik. Most megnyitom a letöltési oldalát – telepítés után indítsd újra a CraftDorát."
                        : "CraftDora needs the Microsoft Edge WebView2 Runtime, which is missing on this PC. The download page opens now – start CraftDora again after installing it.",
                    "CraftDora", MessageBoxButtons.OK, MessageBoxIcon.Information);
                OpenExternal("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
                Close();
                return;
            }

            CoreWebView2 core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = true;
            core.SetVirtualHostNameToFolderMapping(Host, site, CoreWebView2HostResourceAccessKind.Allow);

            // links to other sites (Instagram, GitHub, …) open in the default browser
            core.NewWindowRequested += (s, e) => { e.Handled = true; OpenExternal(e.Uri); };
            core.NavigationStarting += (s, e) =>
            {
                if (e.Uri.StartsWith("http", StringComparison.OrdinalIgnoreCase) &&
                    !e.Uri.StartsWith("https://" + Host + "/", StringComparison.OrdinalIgnoreCase))
                {
                    e.Cancel = true;
                    OpenExternal(e.Uri);
                }
            };
            core.DownloadStarting += OnDownloadStarting;
            core.Navigate("https://" + Host + "/index.html");
        }

        /// <summary>PNG and JSON exports: ask where to save instead of dropping them into Downloads.</summary>
        private void OnDownloadStarting(object sender, CoreWebView2DownloadStartingEventArgs e)
        {
            CoreWebView2Deferral deferral = e.GetDeferral();
            SynchronizationContext.Current.Post(_ =>
            {
                using (deferral)
                using (var dialog = new SaveFileDialog())
                {
                    string name = Path.GetFileName(e.ResultFilePath);
                    string ext = Path.GetExtension(name).ToLowerInvariant();
                    dialog.FileName = name;
                    dialog.OverwritePrompt = true;
                    dialog.Filter = ext == ".png" ? (Hungarian ? "PNG-kép|*.png" : "PNG image|*.png")
                                  : ext == ".json" ? "JSON|*.json"
                                  : (Hungarian ? "Minden fájl|*.*" : "All files|*.*");
                    if (dialog.ShowDialog(this) == DialogResult.OK)
                    {
                        e.ResultFilePath = dialog.FileName;
                        e.Handled = true;   // no download bubble
                    }
                    else e.Cancel = true;
                }
            }, null);
        }

        private static void OpenExternal(string uri)
        {
            try { Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true }); } catch { }
        }
    }
}
