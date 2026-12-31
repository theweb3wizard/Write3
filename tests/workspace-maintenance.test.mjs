import test from 'node:test';
import assert from 'node:assert/strict';
import { isPausedWorkspaceRequest, WORKSPACE_MAINTENANCE } from '../src/lib/workspace-maintenance.ts';
test('AI and external publish endpoints fail closed without blocking saved-content access',()=>{
 assert.equal(WORKSPACE_MAINTENANCE,true);
 for(const path of ['/api/generate','/api/voice-profile','/api/publish/discord']){assert.equal(isPausedWorkspaceRequest(path,'POST'),true);assert.equal(isPausedWorkspaceRequest(path+'/','POST'),true);assert.equal(isPausedWorkspaceRequest(path,'GET'),false);}
 for(const path of ['/api/content','/api/projects','/api/auth/delete-account','/api/payments/create-invoice'])assert.equal(isPausedWorkspaceRequest(path,'POST'),false);
});
