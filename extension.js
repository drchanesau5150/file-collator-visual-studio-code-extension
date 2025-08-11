const vscode = require('vscode');
const path = require('path');

function activate(context) {
	let disposable = vscode.commands.registerCommand('collate-open-files.collate', async function () {
		// Get all currently open files
		const openTabs = vscode.window.tabGroups.all.flatMap(group => group.tabs);
		if (openTabs.length === 0) {
			vscode.window.showInformationMessage('No files are open to collate.');
			return;
		}

		let collatedContent = '';
		const separator = '\n\n========================================\n\n';

		// Loop through each file
		for (const tab of openTabs) {
			if (tab.input instanceof vscode.TabInputText) {
				const document = await vscode.workspace.openTextDocument(tab.input.uri);
				const fileName = path.basename(document.fileName);
				const fileContent = document.getText();

				// Add the file's name and content to our master string
				collatedContent += `// FILE: ${fileName}\n\n`;
				collatedContent += fileContent;
				collatedContent += separator;
			}
		}

		// Find out where to save the new file
		const workspaceFolders = vscode.workspace.workspaceFolders;
		if (!workspaceFolders) {
			vscode.window.showErrorMessage('You must have a folder open to save the file.');
			return;
		}
		const rootPath = workspaceFolders[0].uri;
		const outputPath = vscode.Uri.joinPath(rootPath, 'collated_files.txt');

		// Save the file, open it, and copy its content
		const contentAsUint8Array = new TextEncoder().encode(collatedContent);
		await vscode.workspace.fs.writeFile(outputPath, contentAsUint8Array);
		const newDocument = await vscode.workspace.openTextDocument(outputPath);
		await vscode.window.showTextDocument(newDocument);
		await vscode.env.clipboard.writeText(collatedContent);
		vscode.window.showInformationMessage('Collated files, opened result, and copied to clipboard!');
	});

	context.subscriptions.push(disposable);
}

function deactivate() { }

module.exports = {
	activate,
	deactivate
};