<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\InvalidCredentialsException;
use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    private const string GUARD = 'web';

    public function __construct(private readonly UserRepositoryInterface $users) {}

    /**
     * Creates the account and logs it in.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function register(array $attributes): User
    {
        $user = $this->users->create([
            ...$attributes,
            'password' => Hash::make($attributes['password']),
        ]);

        Auth::guard(self::GUARD)->login($user);

        return $user;
    }

    /**
     * An unknown email and a wrong password fail the same way, so the error does not reveal which it was.
     *
     * The guard issues a new session ID on login, which prevents session fixation.
     *
     * @throws InvalidCredentialsException
     */
    public function login(string $email, string $password): User
    {
        $user = $this->users->findByEmail($email);

        if ($user === null || ! Hash::check($password, $user->password)) {
            throw new InvalidCredentialsException;
        }

        Auth::guard(self::GUARD)->login($user);

        return $user;
    }

    public function logout(): void
    {
        Auth::guard(self::GUARD)->logout();
    }

    /**
     * @throws AuthenticationException
     */
    public function getAuthenticatedUser(): User
    {
        return Auth::authenticate();
    }
}
