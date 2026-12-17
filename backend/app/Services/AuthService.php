<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\InvalidCredentialsException;
use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    private const string TOKEN_NAME = 'api';

    public function __construct(private readonly UserRepositoryInterface $users) {}

    /**
     * Creates the account and logs it in.
     *
     * @param  array<string, mixed>  $attributes
     * @return array{user: User, token: string}
     */
    public function register(array $attributes): array
    {
        return DB::transaction(fn (): array => $this->issueToken($this->users->create([
            ...$attributes,
            'password' => Hash::make($attributes['password']),
        ])));
    }

    /**
     * An unknown email and a wrong password fail the same way, so the error does not reveal which it was.
     *
     * @return array{user: User, token: string}
     *
     * @throws InvalidCredentialsException
     */
    public function login(string $email, string $password): array
    {
        $user = $this->users->findByEmail($email);

        if ($user === null || ! Hash::check($password, $user->password)) {
            throw new InvalidCredentialsException;
        }

        return $this->issueToken($user);
    }

    /**
     * Revokes only the token used for this request, so other devices stay logged in.
     */
    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }

    /**
     * @throws AuthenticationException
     */
    public function getAuthenticatedUser(): User
    {
        return Auth::authenticate();
    }

    /**
     * The plain text token exists only here; the database stores its hash.
     *
     * @return array{user: User, token: string}
     */
    private function issueToken(User $user): array
    {
        return [
            'user' => $user,
            'token' => $user->createToken(self::TOKEN_NAME)->plainTextToken,
        ];
    }
}
