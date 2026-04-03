import { TestBed } from '@angular/core/testing';
import { AuthStore } from './auth.store';
import { UserDto } from '../core/models/auth.model';

describe('AuthStore', () => {
    let store: AuthStore;

    beforeEach(() => {
        localStorage.clear();
        TestBed.configureTestingModule({ providers: [AuthStore] });
        store = TestBed.inject(AuthStore);
    });

    it('should initialize correctly with empty values', () => {
        expect(store.isAuthenticated()).toBe(false);
        expect(store.isAdmin()).toBe(false);
        expect(store.token()).toBeNull();
        expect(store.currentUser()).toBeNull();
    });

    it('should set auth correctly and set status', () => {
        const user: UserDto = { id: 1, username: 'tester', role: 'User', email: 'test@ex.com' };
        store.setAuth(user, 'fake-token');
        
        expect(store.isAuthenticated()).toBe(true);
        expect(store.isAdmin()).toBe(false);
        expect(store.token()).toBe('fake-token');
        expect(store.userId()).toBe(1);
    });

    it('should identify admin correctly', () => {
        const user: UserDto = { id: 1, username: 'boss', role: 'Admin', email: 'boss@ex.com' };
        store.setAuth(user, 'fake-token');
        
        expect(store.isAdmin()).toBe(true);
        expect(store.isAuthenticated()).toBe(true);
    });

    it('should clear on logout', () => {
        store.setAuth({} as UserDto, 'token');
        store.logout();
        
        expect(store.isAuthenticated()).toBe(false);
        expect(store.token()).toBeNull();
    });

    it('should hydrate from localStorage if data exists during initialize', () => {
        const userStr = JSON.stringify({ id: 10, username: 'saved', role: 'User' });
        localStorage.setItem('task_token', 'saved-token');
        localStorage.setItem('task_user', userStr);
        
        store.initialize();
        expect(store.isAuthenticated()).toBe(true);
        expect(store.token()).toBe('saved-token');
        expect(store.currentUser()?.username).toBe('saved');
    });
});
