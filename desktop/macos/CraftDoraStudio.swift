// CraftDora Studio for macOS – a small native window around the web studio (docs/index.html).
// © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3 (see LICENSE).
//
// The page is served from the app bundle through a private URL scheme (craftdora://app/), so
// local storage and IndexedDB (recent projects, progress, paint stash) persist like in a browser.
// Native glue: open panels for <input type=file>, save panels for downloads, printing,
// alert/confirm dialogs and opening external links in the default browser.

import Cocoa
import WebKit

/// Serves the bundled index.html for every request on craftdora://app/…
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    guard let file = Bundle.main.url(forResource: "index", withExtension: "html"),
          let data = try? Data(contentsOf: file), let url = task.request.url else {
      task.didFailWithError(URLError(.fileDoesNotExist)); return
    }
    let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                   headerFields: ["Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache"])!
    task.didReceive(response); task.didReceive(data); task.didFinish()
  }
  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

@main
final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate,
                         WKDownloadDelegate, WKScriptMessageHandler, NSWindowDelegate {
  private var window: NSWindow!
  private var web: WKWebView!
  private let scheme = BundleSchemeHandler()

  static func main() {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.delegate = delegate
    app.setActivationPolicy(.regular)
    app.run()
  }

  func applicationDidFinishLaunching(_ notification: Notification) {
    buildMenu()

    let config = WKWebViewConfiguration()
    config.websiteDataStore = .default()
    config.setURLSchemeHandler(scheme, forURLScheme: "craftdora")
    let content = WKUserContentController()
    content.add(self, name: "craftdora")
    // window.print() → native print panel (with the paper size the page asked for)
    let printBridge = """
      window.print = function () {
        var s = document.getElementById('pageStyle');
        var paper = s && s.textContent.indexOf('A3') >= 0 ? 'a3' : 'a4';
        window.webkit.messageHandlers.craftdora.postMessage('print:' + paper);
      };
      """
    content.addUserScript(WKUserScript(source: printBridge, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
    config.userContentController = content

    web = WKWebView(frame: .zero, configuration: config)
    web.uiDelegate = self
    web.navigationDelegate = self
    web.setValue(false, forKey: "drawsBackground")   // no white flash before the page paints

    window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 820),
                      styleMask: [.titled, .closable, .miniaturizable, .resizable],
                      backing: .buffered, defer: false)
    window.title = "CraftDora"
    window.minSize = NSSize(width: 760, height: 560)
    window.backgroundColor = NSColor(name: nil) { appearance in
      appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
        ? NSColor(red: 0.118, green: 0.106, blue: 0.094, alpha: 1)
        : NSColor(red: 0.937, green: 0.910, blue: 0.863, alpha: 1)
    }
    window.contentView = web
    window.delegate = self
    window.center()
    window.setFrameAutosaveName("CraftDoraMain")
    window.makeKeyAndOrderFront(nil)

    web.load(URLRequest(url: URL(string: "craftdora://app/index.html")!))
    NSApp.activate(ignoringOtherApps: true)
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

  // MARK: menu

  private func buildMenu() {
    let main = NSMenu()
    let appItem = NSMenuItem(); main.addItem(appItem)
    let appMenu = NSMenu()
    appMenu.addItem(withTitle: "About CraftDora", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
    appMenu.addItem(.separator())
    appMenu.addItem(withTitle: "Hide CraftDora", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    let others = appMenu.addItem(withTitle: "Hide Others", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
    others.keyEquivalentModifierMask = [.command, .option]
    appMenu.addItem(.separator())
    appMenu.addItem(withTitle: "Quit CraftDora", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    appItem.submenu = appMenu

    // Edit: clipboard only – Undo (⌘Z) and other shortcuts are handled by the page itself.
    let editItem = NSMenuItem(); main.addItem(editItem)
    let edit = NSMenu(title: "Edit")
    edit.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    edit.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    edit.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    edit.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    editItem.submenu = edit

    let windowItem = NSMenuItem(); main.addItem(windowItem)
    let win = NSMenu(title: "Window")
    win.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    win.addItem(withTitle: "Zoom", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
    let full = win.addItem(withTitle: "Enter Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
    full.keyEquivalentModifierMask = [.command, .control]
    windowItem.submenu = win
    NSApp.windowsMenu = win
    NSApp.mainMenu = main
  }

  // MARK: page → native

  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let body = message.body as? String, body.hasPrefix("print") else { return }
    printPage(a3: body.hasSuffix("a3"))
  }

  private func printPage(a3: Bool) {
    let info = (NSPrintInfo.shared.copy() as? NSPrintInfo) ?? NSPrintInfo()
    info.paperSize = a3 ? NSSize(width: 841.89, height: 1190.55) : NSSize(width: 595.28, height: 841.89)
    info.orientation = .portrait
    info.topMargin = 0; info.bottomMargin = 0; info.leftMargin = 0; info.rightMargin = 0
    info.horizontalPagination = .fit
    info.verticalPagination = .automatic
    info.isHorizontallyCentered = true
    info.isVerticallyCentered = false
    let op = web.printOperation(with: info)
    op.showsPrintPanel = true
    op.showsProgressPanel = true
    op.view?.frame = web.bounds          // without a frame WebKit prints blank pages
    op.runModal(for: window, delegate: nil, didRun: nil, contextInfo: nil)
  }

  // MARK: WKUIDelegate – file picker, dialogs, new windows

  func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
    let panel = NSOpenPanel()
    panel.canChooseFiles = true
    panel.canChooseDirectories = false
    panel.allowsMultipleSelection = parameters.allowsMultipleSelection
    panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.urls : nil) }
  }

  func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
    let alert = NSAlert(); alert.messageText = message; alert.addButton(withTitle: "OK")
    alert.beginSheetModal(for: window) { _ in completionHandler() }
  }

  func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
               initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
    let alert = NSAlert(); alert.messageText = message
    let hu = (Locale.preferredLanguages.first ?? "").hasPrefix("hu")
    alert.addButton(withTitle: "OK"); alert.addButton(withTitle: hu ? "Mégse" : "Cancel")
    alert.beginSheetModal(for: window) { response in completionHandler(response == .alertFirstButtonReturn) }
  }

  func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
               for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
    if let url = navigationAction.request.url { NSWorkspace.shared.open(url) }   // target=_blank → default browser
    return nil
  }

  // MARK: WKNavigationDelegate – keep the app inside, downloads, external links

  func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
               preferences: WKWebpagePreferences,
               decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
    if navigationAction.shouldPerformDownload { decisionHandler(.download, preferences); return }
    if let url = navigationAction.request.url, let s = url.scheme?.lowercased(), ["http", "https", "mailto"].contains(s) {
      NSWorkspace.shared.open(url); decisionHandler(.cancel, preferences); return
    }
    decisionHandler(.allow, preferences)
  }

  func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse,
               decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
    decisionHandler(navigationResponse.canShowMIMEType ? .allow : .download)
  }

  func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
  func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }

  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

  // MARK: WKDownloadDelegate – PNG / JSON exports go through a save panel

  func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
    let panel = NSSavePanel()
    panel.nameFieldStringValue = suggestedFilename
    panel.canCreateDirectories = true
    panel.beginSheetModal(for: window) { result in
      guard result == .OK, let url = panel.url else { completionHandler(nil); return }
      try? FileManager.default.removeItem(at: url)   // the panel already asked about replacing it
      completionHandler(url)
    }
  }

  func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
    let alert = NSAlert(error: error)
    alert.beginSheetModal(for: window, completionHandler: nil)
  }
}
