<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class UserService
{
    public function __construct(private readonly UserRepositoryInterface $users) {}

    /**
     * @return Collection<int, User>
     */
    public function getUsers(): Collection
    {
        return $this->users->getAll();
    }
}
